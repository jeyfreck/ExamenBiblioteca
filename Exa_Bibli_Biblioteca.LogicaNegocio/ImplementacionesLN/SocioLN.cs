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

public class SocioLN : ISocioLN
{
    private readonly IUnidadTrabajoEF _unidadTrabajo;
    private readonly IMapper _mapper;

    public SocioLN(IUnidadTrabajoEF unidadTrabajo, IMapper mapper)
    {
        _unidadTrabajo = unidadTrabajo;
        _mapper = mapper;
    }

    public async Task<Respuesta<List<TSocio>>> ObtenerTodosAsync()
    {
        try
        {
            var entidades = await _unidadTrabajo.Repositorio<Socio>().ObtenerTodosAsync();
            var dtos = _mapper.Map<List<TSocio>>(entidades);
            return new Respuesta<List<TSocio>>(dtos, "Socios obtenidos con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<List<TSocio>>($"Error al obtener los socios: {ex.Message}");
        }
    }

    public async Task<Respuesta<TSocio>> ObtenerPorIdAsync(int id)
    {
        try
        {
            var entidad = await _unidadTrabajo.Repositorio<Socio>().ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<TSocio>("El socio especificado no existe.");
            }
            var dto = _mapper.Map<TSocio>(entidad);
            return new Respuesta<TSocio>(dto, "Socio obtenido con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<TSocio>($"Error al obtener el socio: {ex.Message}");
        }
    }

    public async Task<Respuesta<TSocio>> GuardarAsync(TSocio dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Nombre))
            {
                return new Respuesta<TSocio>("El nombre del socio es obligatorio.");
            }

            var repo = _unidadTrabajo.Repositorio<Socio>();

            if (!string.IsNullOrWhiteSpace(dto.Email))
            {
                var existeEmail = (await repo.BuscarAsync(s => s.Email != null && s.Email.ToLower() == dto.Email.ToLower() && s.SocioId != dto.SocioId)).Any();
                if (existeEmail)
                {
                    return new Respuesta<TSocio>("Ya existe un socio registrado con este correo electrónico.");
                }
            }

            if (dto.SocioId == 0)
            {
                var entidad = _mapper.Map<Socio>(dto);
                entidad.FechaRegistro = DateTime.UtcNow;
                await repo.AgregarAsync(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                dto.SocioId = entidad.SocioId;
                dto.FechaRegistro = entidad.FechaRegistro;
                return new Respuesta<TSocio>(dto, "Socio registrado con éxito.");
            }
            else
            {
                var entidad = await repo.ObtenerPorIdAsync(dto.SocioId);
                if (entidad == null)
                {
                    return new Respuesta<TSocio>("El socio a actualizar no existe.");
                }

                entidad.Nombre = dto.Nombre;
                entidad.Email = dto.Email;
                entidad.Telefono = dto.Telefono;
                entidad.Activo = dto.Activo;
                repo.Actualizar(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                return new Respuesta<TSocio>(dto, "Socio actualizado con éxito.");
            }
        }
        catch (Exception ex)
        {
            return new Respuesta<TSocio>($"Error al guardar el socio: {ex.Message}");
        }
    }

    public async Task<Respuesta<bool>> EliminarAsync(int id)
    {
        try
        {
            var repo = _unidadTrabajo.Repositorio<Socio>();
            var entidad = await repo.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<bool>("El socio a eliminar no existe.");
            }

            var tienePrestamos = (await _unidadTrabajo.Repositorio<Prestamo>().BuscarAsync(p => p.SocioId == id)).Any();
            if (tienePrestamos)
            {
                return new Respuesta<bool>("No se puede eliminar el socio porque registra préstamos asociados.");
            }

            repo.Eliminar(entidad);
            await _unidadTrabajo.GuardarCambiosAsync();
            return new Respuesta<bool>(true, "Socio eliminado con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<bool>($"Error al eliminar el socio: {ex.Message}");
        }
    }
}
