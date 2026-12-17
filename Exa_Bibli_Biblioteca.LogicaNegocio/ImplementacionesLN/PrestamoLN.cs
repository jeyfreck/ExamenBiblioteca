using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Exa_Bibli_Biblioteca.AccesoDatos.InterfazAD;
using Exa_Bibli_Biblioteca.Dominio.Entidades;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.ImplementacionesLN;

public class PrestamoLN : IPrestamoLN
{
    private readonly IUnidadTrabajoEF _unidadTrabajo;
    private readonly IMapper _mapper;

    public PrestamoLN(IUnidadTrabajoEF unidadTrabajo, IMapper mapper)
    {
        _unidadTrabajo = unidadTrabajo;
        _mapper = mapper;
    }

    public async Task<Respuesta<List<TPrestamo>>> ObtenerTodosAsync()
    {
        try
        {
            var prestamos = await _unidadTrabajo.Repositorio<Prestamo>().ObtenerTodosAsync(
                p => p.Socio,
                p => p.DetallePrestamos
            );

            var dtos = _mapper.Map<List<TPrestamo>>(prestamos);

            // Batch-load book titles in a single query to avoid N+1 database round-trips
            var idsFaltantes = dtos
                .SelectMany(p => p.Detalles)
                .Where(d => string.IsNullOrEmpty(d.LibroTitulo))
                .Select(d => d.LibroId)
                .Distinct()
                .ToHashSet();

            if (idsFaltantes.Count > 0)
            {
                var libros = await _unidadTrabajo.Repositorio<Libro>()
                    .BuscarAsync(l => idsFaltantes.Contains(l.LibroId));
                var titulosPorId = libros.ToDictionary(l => l.LibroId, l => l.Titulo);

                foreach (var dDto in dtos.SelectMany(p => p.Detalles))
                {
                    if (string.IsNullOrEmpty(dDto.LibroTitulo) &&
                        titulosPorId.TryGetValue(dDto.LibroId, out var titulo))
                    {
                        dDto.LibroTitulo = titulo;
                    }
                }
            }

            return new Respuesta<List<TPrestamo>>(dtos, "Préstamos obtenidos con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<List<TPrestamo>>($"Error al obtener préstamos: {ex.Message}");
        }
    }

    public async Task<Respuesta<TPrestamo>> ObtenerPorIdAsync(int id)
    {
        try
        {
            var prestamo = (await _unidadTrabajo.Repositorio<Prestamo>().BuscarAsync(p => p.PrestamoId == id)).FirstOrDefault();
            if (prestamo == null)
            {
                return new Respuesta<TPrestamo>("El préstamo especificado no existe.");
            }

            var dto = _mapper.Map<TPrestamo>(prestamo);
            return new Respuesta<TPrestamo>(dto, "Préstamo obtenido con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<TPrestamo>($"Error al obtener el préstamo: {ex.Message}");
        }
    }

    public async Task<Respuesta<TPrestamo>> GuardarAsync(TPrestamo dto)
    {
        try
        {
            if (dto.SocioId <= 0)
            {
                return new Respuesta<TPrestamo>("Debe seleccionar un socio válido para el préstamo.");
            }
            if (dto.Detalles == null || !dto.Detalles.Any())
            {
                return new Respuesta<TPrestamo>("El préstamo debe contener al menos un libro en el detalle.");
            }

            var socio = await _unidadTrabajo.Repositorio<Socio>().ObtenerPorIdAsync(dto.SocioId);
            if (socio == null)
            {
                return new Respuesta<TPrestamo>("El socio indicado no existe.");
            }

            var repoPrestamo = _unidadTrabajo.Repositorio<Prestamo>();
            var repoDetalle = _unidadTrabajo.Repositorio<DetallePrestamo>();
            var repoLibro = _unidadTrabajo.Repositorio<Libro>();

            if (dto.PrestamoId == 0)
            {
                // Pre-validate book existence and stock availability before persisting the loan header
                var cantidadesPorLibro = dto.Detalles
                    .GroupBy(d => d.LibroId)
                    .ToDictionary(g => g.Key, g => g.Sum(x => x.Cantidad <= 0 ? 1 : x.Cantidad));

                var idsLibros = cantidadesPorLibro.Keys.ToHashSet();
                var librosEncontrados = (await repoLibro.BuscarAsync(l => idsLibros.Contains(l.LibroId)))
                    .ToDictionary(l => l.LibroId);

                foreach (var kvp in cantidadesPorLibro)
                {
                    if (!librosEncontrados.TryGetValue(kvp.Key, out var libro))
                    {
                        return new Respuesta<TPrestamo>($"El libro con ID {kvp.Key} no existe.");
                    }
                    if (libro.Stock < kvp.Value)
                    {
                        return new Respuesta<TPrestamo>($"Stock insuficiente para el libro '{libro.Titulo}' (disponible: {libro.Stock}, solicitado: {kvp.Value}).");
                    }
                }

                var entidad = new Prestamo
                {
                    SocioId = dto.SocioId,
                    FechaPrestamo = dto.FechaPrestamo == default ? DateTime.UtcNow : dto.FechaPrestamo,
                    FechaDevolucion = dto.FechaDevolucion,
                    Estado = string.IsNullOrWhiteSpace(dto.Estado) ? "PRESTADO" : dto.Estado
                };

                await repoPrestamo.AgregarAsync(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();

                foreach (var kvp in cantidadesPorLibro)
                {
                    var libro = librosEncontrados[kvp.Key];
                    libro.Stock -= kvp.Value;
                    repoLibro.Actualizar(libro);
                }

                foreach (var d in dto.Detalles)
                {
                    await repoDetalle.AgregarAsync(new DetallePrestamo
                    {
                        PrestamoId = entidad.PrestamoId,
                        LibroId = d.LibroId,
                        Cantidad = d.Cantidad <= 0 ? 1 : d.Cantidad
                    });
                }

                await _unidadTrabajo.GuardarCambiosAsync();

                dto.PrestamoId = entidad.PrestamoId;
                dto.FechaPrestamo = entidad.FechaPrestamo;
                dto.SocioNombre = socio.Nombre;
                return new Respuesta<TPrestamo>(dto, "Préstamo registrado con éxito.");
            }
            else
            {
                var entidad = await repoPrestamo.ObtenerPorIdAsync(dto.PrestamoId);
                if (entidad == null)
                {
                    return new Respuesta<TPrestamo>("El préstamo a actualizar no existe.");
                }

                entidad.SocioId = dto.SocioId;
                entidad.FechaDevolucion = dto.FechaDevolucion;
                entidad.Estado = dto.Estado;
                repoPrestamo.Actualizar(entidad);

                var detallesActuales = await repoDetalle.BuscarAsync(d => d.PrestamoId == dto.PrestamoId);
                foreach (var d in detallesActuales)
                {
                    repoDetalle.Eliminar(d);
                }
                await _unidadTrabajo.GuardarCambiosAsync();

                foreach (var d in dto.Detalles)
                {
                    await repoDetalle.AgregarAsync(new DetallePrestamo
                    {
                        PrestamoId = dto.PrestamoId,
                        LibroId = d.LibroId,
                        Cantidad = d.Cantidad <= 0 ? 1 : d.Cantidad
                    });
                }
                await _unidadTrabajo.GuardarCambiosAsync();

                return new Respuesta<TPrestamo>(dto, "Préstamo actualizado con éxito.");
            }
        }
        catch (Exception ex)
        {
            return new Respuesta<TPrestamo>($"Error al guardar el préstamo: {ex.Message}");
        }
    }

    public async Task<Respuesta<bool>> EliminarAsync(int id)
    {
        try
        {
            var repo = _unidadTrabajo.Repositorio<Prestamo>();
            var entidad = await repo.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<bool>("El préstamo a eliminar no existe.");
            }

            repo.Eliminar(entidad);
            await _unidadTrabajo.GuardarCambiosAsync();
            return new Respuesta<bool>(true, "Préstamo eliminado con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<bool>($"Error al eliminar el préstamo: {ex.Message}");
        }
    }
}
