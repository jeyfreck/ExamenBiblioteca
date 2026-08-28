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

public class EditorialLN : IEditorialesLN
{
    private readonly IUnidadTrabajoEF _unidadTrabajo;
    private readonly IMapper _mapper;

    public EditorialLN(IUnidadTrabajoEF unidadTrabajo, IMapper mapper)
    {
        _unidadTrabajo = unidadTrabajo;
        _mapper = mapper;
    }

    public async Task<Respuesta<List<TEditorial>>> ObtenerTodasAsync()
    {
        try
        {
            var entidades = await _unidadTrabajo.Repositorio<Editorial>().ObtenerTodosAsync();
            var dtos = _mapper.Map<List<TEditorial>>(entidades);
            return new Respuesta<List<TEditorial>>(dtos, "Editoriales obtenidas con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<List<TEditorial>>($"Error al obtener editoriales: {ex.Message}");
        }
    }

    public async Task<Respuesta<TEditorial>> ObtenerPorIdAsync(int id)
    {
        try
        {
            var entidad = await _unidadTrabajo.Repositorio<Editorial>().ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<TEditorial>("La editorial especificada no existe.");
            }
            var dto = _mapper.Map<TEditorial>(entidad);
            return new Respuesta<TEditorial>(dto, "Editorial obtenida con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<TEditorial>($"Error al obtener la editorial: {ex.Message}");
        }
    }

    public async Task<Respuesta<TEditorial>> GuardarAsync(TEditorial dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Nombre))
            {
                return new Respuesta<TEditorial>("El nombre de la editorial es obligatorio.");
            }

            var repo = _unidadTrabajo.Repositorio<Editorial>();

            if (dto.EditorialId == 0)
            {
                var existe = (await repo.BuscarAsync(e => e.Nombre.ToLower() == dto.Nombre.ToLower())).Any();
                if (existe)
                {
                    return new Respuesta<TEditorial>("Ya existe una editorial registrada con el mismo nombre.");
                }

                var entidad = _mapper.Map<Editorial>(dto);
                entidad.CreadoEn = DateTime.UtcNow;
                await repo.AgregarAsync(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                dto.EditorialId = entidad.EditorialId;
                dto.CreadoEn = entidad.CreadoEn;
                return new Respuesta<TEditorial>(dto, "Editorial registrada con éxito.");
            }
            else
            {
                var entidad = await repo.ObtenerPorIdAsync(dto.EditorialId);
                if (entidad == null)
                {
                    return new Respuesta<TEditorial>("La editorial a actualizar no existe.");
                }

                var existe = (await repo.BuscarAsync(e => e.Nombre.ToLower() == dto.Nombre.ToLower() && e.EditorialId != dto.EditorialId)).Any();
                if (existe)
                {
                    return new Respuesta<TEditorial>("Ya existe otra editorial registrada con el mismo nombre.");
                }

                entidad.Nombre = dto.Nombre;
                entidad.Activa = dto.Activa;
                repo.Actualizar(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                return new Respuesta<TEditorial>(dto, "Editorial actualizada con éxito.");
            }
        }
        catch (Exception ex)
        {
            return new Respuesta<TEditorial>($"Error al guardar la editorial: {ex.Message}");
        }
    }

    public async Task<Respuesta<bool>> EliminarAsync(int id)
    {
        try
        {
            var repo = _unidadTrabajo.Repositorio<Editorial>();
            var entidad = await repo.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<bool>("La editorial a eliminar no existe.");
            }

            var tieneLibros = (await _unidadTrabajo.Repositorio<Libro>().BuscarAsync(l => l.EditorialId == id)).Any();
            if (tieneLibros)
            {
                return new Respuesta<bool>("No se puede eliminar la editorial porque tiene libros asociados.");
            }

            repo.Eliminar(entidad);
            await _unidadTrabajo.GuardarCambiosAsync();
            return new Respuesta<bool>(true, "Editorial eliminada con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<bool>($"Error al eliminar la editorial: {ex.Message}");
        }
    }
}
