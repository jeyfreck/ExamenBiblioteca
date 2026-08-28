using System;
using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class Editorial
{
    public int EditorialId { get; set; }

    public string Nombre { get; set; } = null!;

    public bool Activa { get; set; }

    public DateTime CreadoEn { get; set; }

    public virtual ICollection<Libro> Libros { get; set; } = new List<Libro>();
}
