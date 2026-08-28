using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

namespace Exa_Bibli_Biblioteca.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LibroController : ControllerBase
{
    private readonly ILibroLN _libroLN;

    public LibroController(ILibroLN libroLN)
    {
        _libroLN = libroLN;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var respuesta = await _libroLN.ObtenerTodosAsync();
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var respuesta = await _libroLN.ObtenerPorIdAsync(id);
        return respuesta.Exito ? Ok(respuesta) : NotFound(respuesta);
    }

    [HttpPost]
    public async Task<IActionResult> Guardar([FromBody] TLibro dto)
    {
        var respuesta = await _libroLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] TLibro dto)
    {
        dto.LibroId = id;
        var respuesta = await _libroLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var respuesta = await _libroLN.EliminarAsync(id);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }
}
