using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

public interface IAutoresLN
{
    Task<Respuesta<List<TAutor>>> ObtenerTodosAsync();
    Task<Respuesta<TAutor>> ObtenerPorIdAsync(int id);
    Task<Respuesta<TAutor>> GuardarAsync(TAutor dto);
    Task<Respuesta<bool>> EliminarAsync(int id);
}
