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

public class LibroLN : ILibroLN
{
    private readonly IUnidadTrabajoEF _unidadTrabajo;
    private readonly IMapper _mapper;

    public LibroLN(IUnidadTrabajoEF unidadTrabajo, IMapper mapper)
    {
        _unidadTrabajo = unidadTrabajo;
        _mapper = mapper;
    }

    public async Task<Respuesta<List<TLibro>>> ObtenerTodosAsync()
    {
        try
        {
            var libros = await _unidadTrabajo.Repositorio<Libro>().ObtenerTodosAsync(
                l => l.Categoria,
                l => l.Editorial,
                l => l.LibroAutores
            );

            var dtos = _mapper.Map<List<TLibro>>(libros);
            return new Respuesta<List<TLibro>>(dtos, "Libros obtenidos con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<List<TLibro>>($"Error al obtener libros: {ex.Message}");
        }
    }

    public async Task<Respuesta<TLibro>> ObtenerPorIdAsync(int id)
    {
        try
        {
            var libros = await _unidadTrabajo.Repositorio<Libro>().BuscarAsync(l => l.LibroId == id);
            var libro = libros.FirstOrDefault();
            if (libro == null)
            {
                return new Respuesta<TLibro>("El libro especificado no existe.");
            }

            var dto = _mapper.Map<TLibro>(libro);
            return new Respuesta<TLibro>(dto, "Libro obtenido con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<TLibro>($"Error al obtener el libro: {ex.Message}");
        }
    }

    public async Task<Respuesta<TLibro>> GuardarAsync(TLibro dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Titulo))
            {
                return new Respuesta<TLibro>("El título del libro es obligatorio.");
            }
            if (string.IsNullOrWhiteSpace(dto.ISBN))
            {
                return new Respuesta<TLibro>("El ISBN del libro es obligatorio.");
            }
            if (dto.Stock < 0)
            {
                return new Respuesta<TLibro>("El stock del libro no puede ser negativo.");
            }

            var repoLibro = _unidadTrabajo.Repositorio<Libro>();

            var existeIsbn = (await repoLibro.BuscarAsync(l => l.ISBN.ToLower() == dto.ISBN.ToLower() && l.LibroId != dto.LibroId)).Any();
            if (existeIsbn)
            {
                return new Respuesta<TLibro>("Ya existe otro libro registrado con el mismo ISBN.");
            }

            if (dto.LibroId == 0)
            {
                var entidad = _mapper.Map<Libro>(dto);
                entidad.CreadoEn = DateTime.UtcNow;
                await repoLibro.AgregarAsync(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();

                if (dto.AutoresIds != null && dto.AutoresIds.Any())
                {
                    var repoAutor = _unidadTrabajo.Repositorio<LibroAutor>();
                    foreach (var autorId in dto.AutoresIds)
                    {
                        await repoAutor.AgregarAsync(new LibroAutor
                        {
                            LibroId = entidad.LibroId,
                            AutorId = autorId
                        });
                    }
                    await _unidadTrabajo.GuardarCambiosAsync();
                }

                dto.LibroId = entidad.LibroId;
                dto.CreadoEn = entidad.CreadoEn;
                return new Respuesta<TLibro>(dto, "Libro creado con éxito.");
            }
            else
            {
                var entidad = await repoLibro.ObtenerPorIdAsync(dto.LibroId);
                if (entidad == null)
                {
                    return new Respuesta<TLibro>("El libro a actualizar no existe.");
                }

                entidad.Titulo = dto.Titulo;
                entidad.ISBN = dto.ISBN;
                entidad.Stock = dto.Stock;
                entidad.CategoriaId = dto.CategoriaId;
                entidad.EditorialId = dto.EditorialId;
                entidad.Activo = dto.Activo;
                repoLibro.Actualizar(entidad);

                var repoLibroAutor = _unidadTrabajo.Repositorio<LibroAutor>();
                var autoresExistentes = await repoLibroAutor.BuscarAsync(la => la.LibroId == dto.LibroId);
                foreach (var la in autoresExistentes)
                {
                    repoLibroAutor.Eliminar(la);
                }
                await _unidadTrabajo.GuardarCambiosAsync();

                if (dto.AutoresIds != null && dto.AutoresIds.Any())
                {
                    foreach (var autorId in dto.AutoresIds)
                    {
                        await repoLibroAutor.AgregarAsync(new LibroAutor
                        {
                            LibroId = dto.LibroId,
                            AutorId = autorId
                        });
                    }
                    await _unidadTrabajo.GuardarCambiosAsync();
                }

                return new Respuesta<TLibro>(dto, "Libro actualizado con éxito.");
            }
        }
        catch (Exception ex)
        {
            return new Respuesta<TLibro>($"Error al guardar el libro: {ex.Message}");
        }
    }

    public async Task<Respuesta<bool>> EliminarAsync(int id)
    {
        try
        {
            var repo = _unidadTrabajo.Repositorio<Libro>();
            var entidad = await repo.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<bool>("El libro a eliminar no existe.");
            }

            var tienePrestamos = (await _unidadTrabajo.Repositorio<DetallePrestamo>().BuscarAsync(dp => dp.LibroId == id)).Any();
            if (tienePrestamos)
            {
                return new Respuesta<bool>("No se puede eliminar el libro porque está incluido en registros de préstamos.");
            }

            repo.Eliminar(entidad);
            await _unidadTrabajo.GuardarCambiosAsync();
            return new Respuesta<bool>(true, "Libro eliminado con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<bool>($"Error al eliminar el libro: {ex.Message}");
        }
    }
}
