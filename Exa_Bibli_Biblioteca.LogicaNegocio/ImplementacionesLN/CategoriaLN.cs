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

public class CategoriaLN : ICategoriaLN
{
    private readonly IUnidadTrabajoEF _unidadTrabajo;
    private readonly IMapper _mapper;

    public CategoriaLN(IUnidadTrabajoEF unidadTrabajo, IMapper mapper)
    {
        _unidadTrabajo = unidadTrabajo;
        _mapper = mapper;
    }

    public async Task<Respuesta<List<TCategoria>>> ObtenerTodasAsync()
    {
        try
        {
            var entidades = await _unidadTrabajo.Repositorio<Categoria>().ObtenerTodosAsync();
            var dtos = _mapper.Map<List<TCategoria>>(entidades);
            return new Respuesta<List<TCategoria>>(dtos, "Categorías recuperadas con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<List<TCategoria>>($"Error al obtener categorías: {ex.Message}");
        }
    }

    public async Task<Respuesta<TCategoria>> ObtenerPorIdAsync(int id)
    {
        try
        {
            var entidad = await _unidadTrabajo.Repositorio<Categoria>().ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<TCategoria>("La categoría especificada no existe.");
            }
            var dto = _mapper.Map<TCategoria>(entidad);
            return new Respuesta<TCategoria>(dto, "Categoría obtenida con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<TCategoria>($"Error al obtener la categoría: {ex.Message}");
        }
    }

    public async Task<Respuesta<TCategoria>> GuardarAsync(TCategoria dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Nombre))
            {
                return new Respuesta<TCategoria>("El nombre de la categoría es obligatorio.");
            }

            var repo = _unidadTrabajo.Repositorio<Categoria>();

            if (dto.CategoriaId == 0)
            {
                var existe = (await repo.BuscarAsync(c => c.Nombre.ToLower() == dto.Nombre.ToLower())).Any();
                if (existe)
                {
                    return new Respuesta<TCategoria>("Ya existe una categoría con el mismo nombre.");
                }

                var entidad = _mapper.Map<Categoria>(dto);
                await repo.AgregarAsync(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                dto.CategoriaId = entidad.CategoriaId;
                return new Respuesta<TCategoria>(dto, "Categoría creada con éxito.");
            }
            else
            {
                var entidad = await repo.ObtenerPorIdAsync(dto.CategoriaId);
                if (entidad == null)
                {
                    return new Respuesta<TCategoria>("La categoría a actualizar no existe.");
                }

                var existe = (await repo.BuscarAsync(c => c.Nombre.ToLower() == dto.Nombre.ToLower() && c.CategoriaId != dto.CategoriaId)).Any();
                if (existe)
                {
                    return new Respuesta<TCategoria>("Ya existe otra categoría con el mismo nombre.");
                }

                entidad.Nombre = dto.Nombre;
                repo.Actualizar(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                return new Respuesta<TCategoria>(dto, "Categoría actualizada con éxito.");
            }
        }
        catch (Exception ex)
        {
            return new Respuesta<TCategoria>($"Error al guardar la categoría: {ex.Message}");
        }
    }

    public async Task<Respuesta<bool>> EliminarAsync(int id)
    {
        try
        {
            var repo = _unidadTrabajo.Repositorio<Categoria>();
            var entidad = await repo.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<bool>("La categoría a eliminar no existe.");
            }

            var tieneLibros = (await _unidadTrabajo.Repositorio<Libro>().BuscarAsync(l => l.CategoriaId == id)).Any();
            if (tieneLibros)
            {
                return new Respuesta<bool>("No se puede eliminar la categoría porque tiene libros asociados.");
            }

            repo.Eliminar(entidad);
            await _unidadTrabajo.GuardarCambiosAsync();
            return new Respuesta<bool>(true, "Categoría eliminada con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<bool>($"Error al eliminar la categoría: {ex.Message}");
        }
    }
}
