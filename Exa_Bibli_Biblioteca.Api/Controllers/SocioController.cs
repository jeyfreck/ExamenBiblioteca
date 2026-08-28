using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

namespace Exa_Bibli_Biblioteca.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SocioController : ControllerBase
{
    private readonly ISocioLN _socioLN;

    public SocioController(ISocioLN socioLN)
    {
        _socioLN = socioLN;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var respuesta = await _socioLN.ObtenerTodosAsync();
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var respuesta = await _socioLN.ObtenerPorIdAsync(id);
        return respuesta.Exito ? Ok(respuesta) : NotFound(respuesta);
    }

    [HttpPost]
    public async Task<IActionResult> Guardar([FromBody] TSocio dto)
    {
        var respuesta = await _socioLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] TSocio dto)
    {
        dto.SocioId = id;
        var respuesta = await _socioLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var respuesta = await _socioLN.EliminarAsync(id);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }
}
