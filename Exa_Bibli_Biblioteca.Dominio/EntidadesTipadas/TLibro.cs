using System;
using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

public class TLibro
{
    public int LibroId { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string ISBN { get; set; } = string.Empty;
    public int Stock { get; set; }
    public int CategoriaId { get; set; }
    public string? CategoriaNombre { get; set; }
    public int EditorialId { get; set; }
    public string? EditorialNombre { get; set; }
    public bool Activo { get; set; } = true;
    public DateTime CreadoEn { get; set; }
    public List<int> AutoresIds { get; set; } = new List<int>();
    public List<string> AutoresNombres { get; set; } = new List<string>();
}
