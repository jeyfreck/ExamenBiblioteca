using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

public interface ILibroLN
{
    Task<Respuesta<List<TLibro>>> ObtenerTodosAsync();
    Task<Respuesta<TLibro>> ObtenerPorIdAsync(int id);
    Task<Respuesta<TLibro>> GuardarAsync(TLibro dto);
    Task<Respuesta<bool>> EliminarAsync(int id);
}
