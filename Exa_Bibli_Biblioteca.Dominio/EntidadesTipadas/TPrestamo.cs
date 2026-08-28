using System;
using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

public class TPrestamo
{
    public int PrestamoId { get; set; }
    public int SocioId { get; set; }
    public string? SocioNombre { get; set; }
    public DateTime FechaPrestamo { get; set; }
    public DateTime? FechaDevolucion { get; set; }
    public string Estado { get; set; } = "PRESTADO";
    public List<TDetallePrestamo> Detalles { get; set; } = new List<TDetallePrestamo>();
}
