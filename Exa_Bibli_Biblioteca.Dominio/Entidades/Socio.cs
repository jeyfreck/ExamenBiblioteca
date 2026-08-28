using System;
using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class Socio
{
    public int SocioId { get; set; }

    public string Nombre { get; set; } = null!;

    public string? Email { get; set; }

    public string? Telefono { get; set; }

    public DateTime FechaRegistro { get; set; }

    public bool Activo { get; set; }

    public virtual ICollection<Prestamo> Prestamos { get; set; } = new List<Prestamo>();
}
