using System;
using System.Threading.Tasks;

namespace Exa_Bibli_Biblioteca.AccesoDatos.InterfazAD;

public interface IUnidadTrabajoEF : IDisposable
{
    IRepositorioAD<T> Repositorio<T>() where T : class;
    Task<int> GuardarCambiosAsync();
    int GuardarCambios();
}
