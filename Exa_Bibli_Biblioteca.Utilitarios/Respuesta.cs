using System.Collections.Generic;

namespace Exa_Bibli_Biblioteca.Utilitarios;

public class Respuesta<T>
{
    public bool Exito { get; set; } = true;
    public string Mensaje { get; set; } = string.Empty;
    public T? Datos { get; set; }
    public List<string> Errores { get; set; } = new List<string>();

    public Respuesta()
    {
    }

    public Respuesta(T datos, string mensaje = "")
    {
        Exito = true;
        Datos = datos;
        Mensaje = mensaje;
    }

    public Respuesta(string errorMensaje)
    {
        Exito = false;
        Mensaje = errorMensaje;
        Errores.Add(errorMensaje);
    }
}
