namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class LibroAutor
{
    public int LibroAutorId { get; set; }

    public int LibroId { get; set; }

    public int AutorId { get; set; }

    public virtual Libro Libro { get; set; } = null!;

    public virtual Autor Autor { get; set; } = null!;
}
