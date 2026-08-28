using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

namespace Exa_Bibli_Biblioteca.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EditorialesController : ControllerBase
{
    private readonly IEditorialesLN _editorialesLN;

    public EditorialesController(IEditorialesLN editorialesLN)
    {
        _editorialesLN = editorialesLN;
    }

    [HttpGet]
    public async Task<IActionResult> ObtenerTodas()
    {
        var respuesta = await _editorialesLN.ObtenerTodasAsync();
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var respuesta = await _editorialesLN.ObtenerPorIdAsync(id);
        return respuesta.Exito ? Ok(respuesta) : NotFound(respuesta);
    }

    [HttpPost]
    public async Task<IActionResult> Guardar([FromBody] TEditorial dto)
    {
        var respuesta = await _editorialesLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Actualizar(int id, [FromBody] TEditorial dto)
    {
        dto.EditorialId = id;
        var respuesta = await _editorialesLN.GuardarAsync(dto);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var respuesta = await _editorialesLN.EliminarAsync(id);
        return respuesta.Exito ? Ok(respuesta) : BadRequest(respuesta);
    }
}
