IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'ExamenBibliotecaIV')
BEGIN
    CREATE DATABASE ExamenBibliotecaIV;
END;
GO

USE ExamenBibliotecaIV;
GO

IF OBJECT_ID('dbo.DetallePrestamo', 'U') IS NOT NULL DROP TABLE dbo.DetallePrestamo;
IF OBJECT_ID('dbo.Prestamos', 'U') IS NOT NULL DROP TABLE dbo.Prestamos;
IF OBJECT_ID('dbo.Socios', 'U') IS NOT NULL DROP TABLE dbo.Socios;
IF OBJECT_ID('dbo.LibroAutor', 'U') IS NOT NULL DROP TABLE dbo.LibroAutor;
IF OBJECT_ID('dbo.Libros', 'U') IS NOT NULL DROP TABLE dbo.Libros;
IF OBJECT_ID('dbo.Editoriales', 'U') IS NOT NULL DROP TABLE dbo.Editoriales;
IF OBJECT_ID('dbo.Autores', 'U') IS NOT NULL DROP TABLE dbo.Autores;
IF OBJECT_ID('dbo.Categorias', 'U') IS NOT NULL DROP TABLE dbo.Categorias;
GO

CREATE TABLE Categorias(
    CategoriaId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL UNIQUE
);
GO

CREATE TABLE Autores(
    AutorId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL,
    Nacionalidad NVARCHAR(100) NULL,
    FechaRegistro DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE Editoriales(
    EditorialId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL UNIQUE,
    Activa BIT NOT NULL DEFAULT 1,
    CreadoEn DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE Libros(
    LibroId INT IDENTITY(1,1) PRIMARY KEY,
    Titulo NVARCHAR(200) NOT NULL,
    ISBN NVARCHAR(20) NOT NULL UNIQUE,
    Stock INT NOT NULL,
    CategoriaId INT NOT NULL,
    EditorialId INT NOT NULL,
    Activo BIT NOT NULL DEFAULT 1,
    CreadoEn DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),

    CONSTRAINT FK_Libro_Categoria FOREIGN KEY (CategoriaId)
        REFERENCES Categorias(CategoriaId),

    CONSTRAINT FK_Libro_Editorial FOREIGN KEY (EditorialId)
        REFERENCES Editoriales(EditorialId),

    CONSTRAINT CK_Stock CHECK (Stock >= 0)
);
GO

CREATE TABLE LibroAutor(
    LibroAutorId INT IDENTITY(1,1) PRIMARY KEY,
    LibroId INT NOT NULL,
    AutorId INT NOT NULL,

    CONSTRAINT FK_LibroAutor_Libro FOREIGN KEY (LibroId)
        REFERENCES Libros(LibroId)
        ON DELETE CASCADE,

    CONSTRAINT FK_LibroAutor_Autor FOREIGN KEY (AutorId)
        REFERENCES Autores(AutorId)
);
GO

CREATE TABLE Socios(
    SocioId INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(150) NOT NULL,
    Email NVARCHAR(254) NULL,
    Telefono NVARCHAR(25) NULL,
    FechaRegistro DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
    Activo BIT NOT NULL DEFAULT 1,

    CONSTRAINT UQ_Socio_Email UNIQUE (Email),
    CONSTRAINT CK_Socio_Email CHECK (
        Email IS NULL OR Email LIKE '%_@_%._%'
    )
);
GO

CREATE TABLE Prestamos(
    PrestamoId INT IDENTITY(1,1) PRIMARY KEY,
    SocioId INT NOT NULL,
    FechaPrestamo DATETIME2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
    FechaDevolucion DATE NULL,
    Estado NVARCHAR(50) NOT NULL DEFAULT 'PRESTADO',

    CONSTRAINT FK_Prestamo_Socio FOREIGN KEY (SocioId)
        REFERENCES Socios(SocioId)
);
GO

CREATE TABLE DetallePrestamo(
    DetalleId INT IDENTITY(1,1) PRIMARY KEY,
    PrestamoId INT NOT NULL,
    LibroId INT NOT NULL,
    Cantidad INT NOT NULL DEFAULT 1,

    CONSTRAINT FK_DetallePrestamo_Prestamo FOREIGN KEY (PrestamoId)
        REFERENCES Prestamos(PrestamoId)
        ON DELETE CASCADE,

    CONSTRAINT FK_DetallePrestamo_Libro FOREIGN KEY (LibroId)
        REFERENCES Libros(LibroId),

    CONSTRAINT CK_Cantidad CHECK (Cantidad > 0)
);
GO

-- Semilla de Datos
INSERT INTO Categorias (Nombre) VALUES 
(N'Ficción'), (N'Ciencia Ficción'), (N'Historia'), (N'Tecnología'), (N'Filosofía');

INSERT INTO Autores (Nombre, Nacionalidad) VALUES 
(N'Gabriel García Márquez', N'Colombiana'),
(N'Isabel Allende', N'Chilena'),
(N'George Orwell', N'Británica'),
(N'Miguel de Cervantes', N'Española');

INSERT INTO Editoriales (Nombre, Activa) VALUES 
(N'Editorial Planeta', 1),
(N'Penguin Random House', 1),
(N'Alianza Editorial', 1);

INSERT INTO Libros (Titulo, ISBN, Stock, CategoriaId, EditorialId, Activo) VALUES 
(N'Cien Años de Soledad', N'978-0307474728', 10, 1, 1, 1),
(N'1984', N'978-0451524935', 5, 2, 2, 1),
(N'Don Quijote de la Mancha', N'978-8420412146', 8, 1, 3, 1),
(N'La Casa de los Espíritus', N'978-0307474729', 7, 1, 1, 1);

INSERT INTO LibroAutor (LibroId, AutorId) VALUES 
(1, 1), (2, 3), (3, 4), (4, 2);

INSERT INTO Socios (Nombre, Email, Telefono, Activo) VALUES 
(N'Carlos Rodríguez', N'carlos.rodriguez@example.com', N'8888-1111', 1),
(N'María Fernández', N'maria.fernandez@example.com', N'8888-2222', 1),
(N'Juan Pérez', N'juan.perez@example.com', N'8888-3333', 1);

INSERT INTO Prestamos (SocioId, FechaDevolucion, Estado) VALUES 
(1, '2026-09-15', N'PRESTADO'),
(2, '2026-09-10', N'DEVUELTO');

INSERT INTO DetallePrestamo (PrestamoId, LibroId, Cantidad) VALUES 
(1, 1, 1),
(1, 2, 1),
(2, 3, 1);
GO
