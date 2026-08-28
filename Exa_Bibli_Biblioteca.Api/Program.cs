using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using AutoMapper;
using Exa_Bibli_Biblioteca.AccesoDatos.Contexto;
using Exa_Bibli_Biblioteca.AccesoDatos.Implementaciones;
using Exa_Bibli_Biblioteca.AccesoDatos.InterfazAD;
using Exa_Bibli_Biblioteca.LogicaNegocio.ImplementacionesLN;
using Exa_Bibli_Biblioteca.LogicaNegocio.InterfacesLN;
using Exa_Bibli_Biblioteca.LogicaNegocio.Mapeos;

var builder = WebApplication.CreateBuilder(args);

// DbContext
builder.Services.AddDbContext<ExamenBibliotecaIVContext>(options =>
    options
        .UseLazyLoadingProxies()
        .UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddLocalization(options => options.ResourcesPath = "Recursos");

builder.Services.AddControllers().AddJsonOptions(o =>
{
    o.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    o.JsonSerializerOptions.MaxDepth = 0;
});

// Dependency Injection
builder.Services.AddScoped<IUnidadTrabajoEF, UnidadTrabajoEF>();
builder.Services.AddScoped<ICategoriaLN, CategoriaLN>();
builder.Services.AddScoped<IAutoresLN, AutorLN>();
builder.Services.AddScoped<IEditorialesLN, EditorialLN>();
builder.Services.AddScoped<ILibroLN, LibroLN>();
builder.Services.AddScoped<ISocioLN, SocioLN>();
builder.Services.AddScoped<IPrestamoLN, PrestamoLN>();

// AutoMapper
builder.Services.AddAutoMapper(typeof(AutoMapperProfile));

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "ExamenBibliotecaIV API v1");
    c.RoutePrefix = string.Empty;
});

app.UseCors("AllowAll");

app.UseAuthorization();

app.MapControllers();

app.Run();
