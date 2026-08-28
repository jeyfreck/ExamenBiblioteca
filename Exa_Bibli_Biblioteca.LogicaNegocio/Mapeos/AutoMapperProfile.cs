using System.Linq;
using AutoMapper;
using Exa_Bibli_Biblioteca.Dominio.Entidades;
using Exa_Bibli_Biblioteca.Dominio.EntidadesTipadas;

namespace Exa_Bibli_Biblioteca.LogicaNegocio.Mapeos;

public class AutoMapperProfile : Profile
{
    public AutoMapperProfile()
    {
        // Categorias
        CreateMap<Categoria, TCategoria>().ReverseMap();

        // Autores
        CreateMap<Autor, TAutor>().ReverseMap();

        // Editoriales
        CreateMap<Editorial, TEditorial>().ReverseMap();

        // Socios
        CreateMap<Socio, TSocio>().ReverseMap();

        // Libros
        CreateMap<Libro, TLibro>()
            .ForMember(dest => dest.CategoriaNombre, opt => opt.MapFrom(src => src.Categoria != null ? src.Categoria.Nombre : string.Empty))
            .ForMember(dest => dest.EditorialNombre, opt => opt.MapFrom(src => src.Editorial != null ? src.Editorial.Nombre : string.Empty))
            .ForMember(dest => dest.AutoresIds, opt => opt.MapFrom(src => src.LibroAutores.Select(la => la.AutorId).ToList()))
            .ForMember(dest => dest.AutoresNombres, opt => opt.MapFrom(src => src.LibroAutores.Select(la => la.Autor != null ? la.Autor.Nombre : string.Empty).ToList()));

        CreateMap<TLibro, Libro>()
            .ForMember(dest => dest.Categoria, opt => opt.Ignore())
            .ForMember(dest => dest.Editorial, opt => opt.Ignore())
            .ForMember(dest => dest.LibroAutores, opt => opt.Ignore())
            .ForMember(dest => dest.DetallePrestamos, opt => opt.Ignore());

        // DetallePrestamo
        CreateMap<DetallePrestamo, TDetallePrestamo>()
            .ForMember(dest => dest.LibroTitulo, opt => opt.MapFrom(src => src.Libro != null ? src.Libro.Titulo : string.Empty));

        CreateMap<TDetallePrestamo, DetallePrestamo>()
            .ForMember(dest => dest.Prestamo, opt => opt.Ignore())
            .ForMember(dest => dest.Libro, opt => opt.Ignore());

        // Prestamos
        CreateMap<Prestamo, TPrestamo>()
            .ForMember(dest => dest.SocioNombre, opt => opt.MapFrom(src => src.Socio != null ? src.Socio.Nombre : string.Empty))
            .ForMember(dest => dest.Detalles, opt => opt.MapFrom(src => src.DetallePrestamos));

        CreateMap<TPrestamo, Prestamo>()
            .ForMember(dest => dest.Socio, opt => opt.Ignore())
            .ForMember(dest => dest.DetallePrestamos, opt => opt.Ignore());
    }
}
