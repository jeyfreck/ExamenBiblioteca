using System;

namespace Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

public class TSocio
{
    public int SocioId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Telefono { get; set; }
    public DateTime FechaRegistro { get; set; }
    public bool Activo { get; set; } = true;
}
