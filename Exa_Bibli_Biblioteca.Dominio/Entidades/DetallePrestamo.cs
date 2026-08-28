namespace Exa_Bibli_Biblioteca.Dominio.Entidades;

public partial class DetallePrestamo
{
    public int DetalleId { get; set; }

    public int PrestamoId { get; set; }

    public int LibroId { get; set; }

    public int Cantidad { get; set; }

    public virtual Prestamo Prestamo { get; set; } = null!;

    public virtual Libro Libro { get; set; } = null!;
}
