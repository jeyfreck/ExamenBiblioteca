using Microsoft.EntityFrameworkCore;
using Exa_Bibli_Biblioteca.Dominio.Entidades;

namespace Exa_Bibli_Biblioteca.AccesoDatos.Contexto;

public partial class ExamenBibliotecaIVContext : DbContext
{
    public ExamenBibliotecaIVContext()
    {
    }

    public ExamenBibliotecaIVContext(DbContextOptions<ExamenBibliotecaIVContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Autor> Autores { get; set; }
    public virtual DbSet<Categoria> Categorias { get; set; }
    public virtual DbSet<DetallePrestamo> DetallePrestamos { get; set; }
    public virtual DbSet<Editorial> Editoriales { get; set; }
    public virtual DbSet<Libro> Libros { get; set; }
    public virtual DbSet<LibroAutor> LibroAutores { get; set; }
    public virtual DbSet<Prestamo> Prestamos { get; set; }
    public virtual DbSet<Socio> Socios { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Autor>(entity =>
        {
            entity.ToTable("Autores");
            entity.HasKey(e => e.AutorId);
            entity.Property(e => e.Nombre).HasMaxLength(150);
            entity.Property(e => e.Nacionalidad).HasMaxLength(100);
            entity.Property(e => e.FechaRegistro).HasDefaultValueSql("SYSUTCDATETIME()");
        });

        modelBuilder.Entity<Categoria>(entity =>
        {
            entity.ToTable("Categorias");
            entity.HasKey(e => e.CategoriaId);
            entity.HasIndex(e => e.Nombre).IsUnique();
            entity.Property(e => e.Nombre).HasMaxLength(100);
        });

        modelBuilder.Entity<Editorial>(entity =>
        {
            entity.ToTable("Editoriales");
            entity.HasKey(e => e.EditorialId);
            entity.HasIndex(e => e.Nombre).IsUnique();
            entity.Property(e => e.Nombre).HasMaxLength(150);
            entity.Property(e => e.Activa).HasDefaultValue(true);
            entity.Property(e => e.CreadoEn).HasDefaultValueSql("SYSUTCDATETIME()");
        });

        modelBuilder.Entity<Libro>(entity =>
        {
            entity.ToTable("Libros");
            entity.HasKey(e => e.LibroId);
            entity.HasIndex(e => e.ISBN).IsUnique();
            entity.Property(e => e.Titulo).HasMaxLength(200);
            entity.Property(e => e.ISBN).HasMaxLength(20);
            entity.Property(e => e.Activo).HasDefaultValue(true);
            entity.Property(e => e.CreadoEn).HasDefaultValueSql("SYSUTCDATETIME()");

            entity.HasOne(d => d.Categoria)
                .WithMany(p => p.Libros)
                .HasForeignKey(d => d.CategoriaId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Libro_Categoria");

            entity.HasOne(d => d.Editorial)
                .WithMany(p => p.Libros)
                .HasForeignKey(d => d.EditorialId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Libro_Editorial");
        });

        modelBuilder.Entity<LibroAutor>(entity =>
        {
            entity.ToTable("LibroAutor");
            entity.HasKey(e => e.LibroAutorId);

            entity.HasOne(d => d.Libro)
                .WithMany(p => p.LibroAutores)
                .HasForeignKey(d => d.LibroId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_LibroAutor_Libro");

            entity.HasOne(d => d.Autor)
                .WithMany(p => p.LibroAutores)
                .HasForeignKey(d => d.AutorId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_LibroAutor_Autor");
        });

        modelBuilder.Entity<Socio>(entity =>
        {
            entity.ToTable("Socios");
            entity.HasKey(e => e.SocioId);
            entity.HasIndex(e => e.Email).IsUnique();
            entity.Property(e => e.Nombre).HasMaxLength(150);
            entity.Property(e => e.Email).HasMaxLength(254);
            entity.Property(e => e.Telefono).HasMaxLength(25);
            entity.Property(e => e.Activo).HasDefaultValue(true);
            entity.Property(e => e.FechaRegistro).HasDefaultValueSql("SYSUTCDATETIME()");
        });

        modelBuilder.Entity<Prestamo>(entity =>
        {
            entity.ToTable("Prestamos");
            entity.HasKey(e => e.PrestamoId);
            entity.Property(e => e.Estado).HasMaxLength(50).HasDefaultValue("PRESTADO");
            entity.Property(e => e.FechaPrestamo).HasDefaultValueSql("SYSUTCDATETIME()");

            entity.HasOne(d => d.Socio)
                .WithMany(p => p.Prestamos)
                .HasForeignKey(d => d.SocioId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Prestamo_Socio");
        });

        modelBuilder.Entity<DetallePrestamo>(entity =>
        {
            entity.ToTable("DetallePrestamo");
            entity.HasKey(e => e.DetalleId);
            entity.Property(e => e.Cantidad).HasDefaultValue(1);

            entity.HasOne(d => d.Prestamo)
                .WithMany(p => p.DetallePrestamos)
                .HasForeignKey(d => d.PrestamoId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_DetallePrestamo_Prestamo");

            entity.HasOne(d => d.Libro)
                .WithMany(p => p.DetallePrestamos)
                .HasForeignKey(d => d.LibroId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DetallePrestamo_Libro");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
