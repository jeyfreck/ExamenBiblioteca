using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Exa_Bibli_Biblioteca.AccesoDatos.Contexto;
using Exa_Bibli_Biblioteca.AccesoDatos.InterfazAD;

namespace Exa_Bibli_Biblioteca.AccesoDatos.Implementaciones;

public class UnidadTrabajoEF : IUnidadTrabajoEF
{
    private readonly ExamenBibliotecaIVContext _contexto;
    private readonly Dictionary<Type, object> _repositorios;

    public UnidadTrabajoEF(ExamenBibliotecaIVContext contexto)
    {
        _contexto = contexto;
        _repositorios = new Dictionary<Type, object>();
    }

    public IRepositorioAD<T> Repositorio<T>() where T : class
    {
        var tipo = typeof(T);
        if (!_repositorios.ContainsKey(tipo))
        {
            var repoInstancia = new RepositorioAD<T>(_contexto);
            _repositorios.Add(tipo, repoInstancia);
        }
        return (IRepositorioAD<T>)_repositorios[tipo];
    }

    public async Task<int> GuardarCambiosAsync()
    {
        return await _contexto.SaveChangesAsync();
    }

    public int GuardarCambios()
    {
        return _contexto.SaveChanges();
    }

    public void Dispose()
    {
        _contexto.Dispose();
    }
}
