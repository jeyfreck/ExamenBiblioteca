using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

public interface ICategoriaLN
{
    Task<Respuesta<List<TCategoria>>> ObtenerTodasAsync();
    Task<Respuesta<TCategoria>> ObtenerPorIdAsync(int id);
    Task<Respuesta<TCategoria>> GuardarAsync(TCategoria dto);
    Task<Respuesta<bool>> EliminarAsync(int id);
}
