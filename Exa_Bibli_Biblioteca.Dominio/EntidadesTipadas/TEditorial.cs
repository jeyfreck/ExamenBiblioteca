using System;

namespace Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

public class TEditorial
{
    public int EditorialId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public bool Activa { get; set; } = true;
    public DateTime CreadoEn { get; set; }
}
