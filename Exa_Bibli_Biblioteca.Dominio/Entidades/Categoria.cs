using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class Categoria
{
    public int CategoriaId { get; set; }

    public string Nombre { get; set; } = null!;

    public virtual ICollection<Libro> Libros { get; set; } = new List<Libro>();
}
