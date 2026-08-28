using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

namespace Exa_Bibli_Biblioteca.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutoresController : ControllerBase
{
    private readonly IAutoresLN _autoresLN;

    public AutoresController(IAutoresLN autoresLN)
    {
        _autoresLN = autoresLN;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var respuesta = await _autoresLN.ObtenerTodosAsync();
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var respuesta = await _autoresLN.ObtenerPorIdAsync(id);
        return respuesta.Exito ? Ok(respuesta) : NotFound(respuesta);
    }

    [HttpPost]
    public async Task<IActionResult> Guardar([FromBody] TAutor dto)
    {
        var respuesta = await _autoresLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] TAutor dto)
    {
        dto.AutorId = id;
        var respuesta = await _autoresLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var respuesta = await _autoresLN.EliminarAsync(id);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }
}
