using System;
using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class Libro
{
    public int LibroId { get; set; }

    public string Titulo { get; set; } = null!;

    public string ISBN { get; set; } = null!;

    public int Stock { get; set; }

    public int CategoriaId { get; set; }

    public int EditorialId { get; set; }

    public bool Activo { get; set; }

    public DateTime CreadoEn { get; set; }

    public virtual Categoria Categoria { get; set; } = null!;

    public virtual Editorial Editorial { get; set; } = null!;

    public virtual ICollection<LibroAutor> LibroAutores { get; set; } = new List<LibroAutor>();

    public virtual ICollection<DetallePrestamo> DetallePrestamos { get; set; } = new List<DetallePrestamo>();
}
