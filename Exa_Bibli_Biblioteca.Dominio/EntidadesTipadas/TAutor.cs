using System;

namespace Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

public class TAutor
{
    public int AutorId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Nacionalidad { get; set; }
    public DateTime FechaRegistro { get; set; }
}
