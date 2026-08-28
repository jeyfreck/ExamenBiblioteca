using System;
using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class Autor
{
    public int AutorId { get; set; }

    public string Nombre { get; set; } = null!;

    public string? Nacionalidad { get; set; }

    public DateTime FechaRegistro { get; set; }

    public virtual ICollection<LibroAutor> LibroAutores { get; set; } = new List<LibroAutor>();
}
