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

public class AutorLN : IAutoresLN
{
    private readonly IUnidadTrabajoEF _unidadTrabajo;
    private readonly IMapper _mapper;

    public AutorLN(IUnidadTrabajoEF unidadTrabajo, IMapper mapper)
    {
        _unidadTrabajo = unidadTrabajo;
        _mapper = mapper;
    }

    public async Task<Respuesta<List<TAutor>>> ObtenerTodosAsync()
    {
        try
        {
            var entidades = await _unidadTrabajo.Repositorio<Autor>().ObtenerTodosAsync();
            var dtos = _mapper.Map<List<TAutor>>(entidades);
            return new Respuesta<List<TAutor>>(dtos, "Autores obtenidos con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<List<TAutor>>($"Error al obtener autores: {ex.Message}");
        }
    }

    public async Task<Respuesta<TAutor>> ObtenerPorIdAsync(int id)
    {
        try
        {
            var entidad = await _unidadTrabajo.Repositorio<Autor>().ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<TAutor>("El autor especificado no existe.");
            }
            var dto = _mapper.Map<TAutor>(entidad);
            return new Respuesta<TAutor>(dto, "Autor obtenido con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<TAutor>($"Error al obtener el autor: {ex.Message}");
        }
    }

    public async Task<Respuesta<TAutor>> GuardarAsync(TAutor dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Nombre))
            {
                return new Respuesta<TAutor>("El nombre del autor es obligatorio.");
            }

            var repo = _unidadTrabajo.Repositorio<Autor>();

            if (dto.AutorId == 0)
            {
                var entidad = _mapper.Map<Autor>(dto);
                entidad.FechaRegistro = DateTime.UtcNow;
                await repo.AgregarAsync(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                dto.AutorId = entidad.AutorId;
                dto.FechaRegistro = entidad.FechaRegistro;
                return new Respuesta<TAutor>(dto, "Autor registrado con éxito.");
            }
            else
            {
                var entidad = await repo.ObtenerPorIdAsync(dto.AutorId);
                if (entidad == null)
                {
                    return new Respuesta<TAutor>("El autor a actualizar no existe.");
                }

                entidad.Nombre = dto.Nombre;
                entidad.Nacionalidad = dto.Nacionalidad;
                repo.Actualizar(entidad);
                await _unidadTrabajo.GuardarCambiosAsync();
                return new Respuesta<TAutor>(dto, "Autor actualizado con éxito.");
            }
        }
        catch (Exception ex)
        {
            return new Respuesta<TAutor>($"Error al guardar el autor: {ex.Message}");
        }
    }

    public async Task<Respuesta<bool>> EliminarAsync(int id)
    {
        try
        {
            var repo = _unidadTrabajo.Repositorio<Autor>();
            var entidad = await repo.ObtenerPorIdAsync(id);
            if (entidad == null)
            {
                return new Respuesta<bool>("El autor a eliminar no existe.");
            }

            var tieneLibros = (await _unidadTrabajo.Repositorio<LibroAutor>().BuscarAsync(la => la.AutorId == id)).Any();
            if (tieneLibros)
            {
                return new Respuesta<bool>("No se puede eliminar el autor porque tiene libros vinculados.");
            }

            repo.Eliminar(entidad);
            await _unidadTrabajo.GuardarCambiosAsync();
            return new Respuesta<bool>(true, "Autor eliminado con éxito.");
        }
        catch (Exception ex)
        {
            return new Respuesta<bool>($"Error al eliminar el autor: {ex.Message}");
        }
    }
}
