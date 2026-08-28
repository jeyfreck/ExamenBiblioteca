using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;
using Exa_Bibli_Biblioteca.Utilitarios;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;

public interface IPrestamoLN
{
    Task<Respuesta<List<TPrestamo>>> ObtenerTodosAsync();
    Task<Respuesta<TPrestamo>> ObtenerPorIdAsync(int id);
    Task<Respuesta<TPrestamo>> GuardarAsync(TPrestamo dto);
    Task<Respuesta<bool>> EliminarAsync(int id);
}
