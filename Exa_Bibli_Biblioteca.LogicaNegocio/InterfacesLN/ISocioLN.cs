using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

public interface ISocioLN
{
    Task<Respuesta<List<TSocio>>> ObtenerTodosAsync();
    Task<Respuesta<TSocio>> ObtenerPorIdAsync(int id);
    Task<Respuesta<TSocio>> GuardarAsync(TSocio dto);
    Task<Respuesta<bool>> EliminarAsync(int id);
}
