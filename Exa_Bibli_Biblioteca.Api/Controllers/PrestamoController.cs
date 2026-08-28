using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

namespace Exa_Bibli_Biblioteca.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PrestamoController : ControllerBase
{
    private readonly IPrestamoLN _prestamoLN;

    public PrestamoController(IPrestamoLN prestamoLN)
    {
        _prestamoLN = prestamoLN;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerTodos()
    {
        var respuesta = await _prestamoLN.ObtenerTodosAsync();
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var respuesta = await _prestamoLN.ObtenerPorIdAsync(id);
        return respuesta.Exito ? Ok(respuesta) : NotFound(respuesta);
    }

    [HttpPost]
    public async Task<IActionResult> Guardar([FromBody] TPrestamo dto)
    {
        var respuesta = await _prestamoLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] TPrestamo dto)
    {
        dto.PrestamoId = id;
        var respuesta = await _prestamoLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var respuesta = await _prestamoLN.EliminarAsync(id);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }
}
