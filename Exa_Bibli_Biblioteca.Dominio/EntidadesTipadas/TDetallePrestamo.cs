namespace Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

public class TDetallePrestamo
{
    public int DetalleId { get; set; }
    public int PrestamoId { get; set; }
    public int LibroId { get; set; }
    public string? LibroTitulo { get; set; }
    public int Cantidad { get; set; }
}
