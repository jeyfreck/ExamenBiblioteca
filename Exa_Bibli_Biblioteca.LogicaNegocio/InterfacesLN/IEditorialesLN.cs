using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

public interface IEditorialesLN
{
    Task<Respuesta<List<TEditorial>>> ObtenerTodasAsync();
    Task<Respuesta<TEditorial>> ObtenerPorIdAsync(int id);
    Task<Respuesta<TEditorial>> GuardarAsync(TEditorial dto);
    Task<Respuesta<bool>> EliminarAsync(int id);
}
