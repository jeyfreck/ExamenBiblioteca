using System;
using System.Collections.Generic;
using System.Linq.Expressions;
using System.Threading.Tasks;

namespace Exa_Bibli_Biblioteca.AccesoDatos.InterfazAD;

public interface IRepositorioAD<T> where T : class
{
    Task<IEnumerable<T>> ObtenerTodosAsync();
    Task<IEnumerable<T>> ObtenerTodosAsync(params Expression<Func<T, object>>[] includes);
    Task<T?> ObtenerPorIdAsync(int id);
    Task<IEnumerable<T>> BuscarAsync(Expression<Func<T, bool>> predicado);
    Task AgregarAsync(T entidad);
    void Actualizar(T entidad);
    void Eliminar(T entidad);
    Task EliminarPorIdAsync(int id);
}
