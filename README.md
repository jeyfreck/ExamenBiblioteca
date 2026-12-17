# 📚 Sistema de Gestión de Biblioteca (N-Layer .NET 10 + Angular 18)

[![.NET](https://img.shields.io/badge/.NET-10.0_Web_API-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![C#](https://img.shields.io/badge/C%23-Entity_Framework_Core-239120?style=for-the-badge&logo=csharp&logoColor=white)](https://learn.microsoft.com/dotnet/csharp/)
[![SQL Server](https://img.shields.io/badge/SQL_Server-T--SQL-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)
[![Angular](https://img.shields.io/badge/Angular-18.2-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

Aplicación empresarial **Full-Stack** para la administración integral de bibliotecas, control de catálogo bibliográfico, gestión de socios y procesamiento transaccional de préstamos y devoluciones.

Construida bajo **Arquitectura Limpia en N-Capas** en el Back-end (**ASP.NET Core 10 Web API** + **Entity Framework Core 10**) aplicando los patrones **Generic Repository**, **Unit of Work (`UnidadTrabajoEF`)** y **AutoMapper**, junto con un cliente SPA moderno en **Angular 18** y **Bootstrap 5**.

---

## 🏛️ Arquitectura del Sistema

```text
┌─────────────────────────────────────────────────────────────────┐
│             Front-end SPA (Angular 18 + Bootstrap 5)            │
│    Libros | Autores | Categorías | Editoriales | Socios | Prést.│
└────────────────────────────────┬────────────────────────────────┘
                                 │ REST API (JSON / HTTP)
┌────────────────────────────────▼────────────────────────────────┐
│               Back-end Web API .NET 10 (N-Capas)                │
│  [Api] ──▶ [LogicaNegocio + AutoMapper] ──▶ [AccesoDatos (UoW)] │
│                            │                                    │
│             [Dominio / DTOs] & [Utilitarios Respuesta<T>]       │
└────────────────────────────────┬────────────────────────────────┘
                                 │ EF Core 10 (T-SQL)
┌────────────────────────────────▼────────────────────────────────┐
│            Base de Datos Relacional (SQL Server)                │
│                      ExamenBibliotecaIV                         │
└─────────────────────────────────────────────────────────────────┘
```

### Capas de la Solución (`.NET 10`)
1. **`Exa_Bibli_Biblioteca.Dominio`**: Entidades relacionales (`Libro`, `Autor`, `LibroAutor`, `Categoria`, `Editorial`, `Socio`, `Prestamo`, `DetallePrestamo`) y objetos de transferencia tipados (`EntidadesTipadas`: `TLibro`, `TPrestamo`, `TSocio`, etc.).
2. **`Exa_Bibli_Biblioteca.AccesoDatos`**: `ExamenBibliotecaIVContext` (EF Core 10) e implementación de los patrones **Repositorio Genérico** (`RepositorioAD<T>`) y **Unidad de Trabajo** (`UnidadTrabajoEF`).
3. **`Exa_Bibli_Biblioteca.LogicaNegocio`**: Reglas de negocio transaccionales, validación de inventario/stock disponible en préstamos y perfiles de mapeo con **AutoMapper** (`AutoMapperProfile`).
4. **`Exa_Bibli_Biblioteca.Utilitarios`**: Envoltorio genérico estandarizado `Respuesta<T>` para respuestas HTTP consistentes.
5. **`Exa_Bibli_Biblioteca.Api`**: Controladores RESTful (`LibroController`, `AutoresController`, `CategoriaController`, `EditorialesController`, `SocioController`, `PrestamoController`) documentados con **Swagger / OpenAPI**.

---

## 🗄️ Modelo de Base de Datos (`init_db.sql`)

El script transaccional T-SQL inicializa la base de datos **`ExamenBibliotecaIV`** con integridad referencial completa y restricciones de dominio (`UNIQUE`, `CHECK (Stock >= 0)`, llaves foráneas en cascada):

- **`Categorias`**, **`Autores`** y **`Editoriales`**: Catálogos maestros normalizados.
- **`Libros`** y **`LibroAutor`**: Gestión de ISBN único, control de stock disponible y relación muchos-a-muchos entre obras y autores.
- **`Socios`**: Registro de lectores afiliados y estado de membresía.
- **`Prestamos`** y **`DetallePrestamo`**: Cabecera y líneas de préstamo bibliográfico con control de fechas y devoluciones.

---

## ⚙️ Instalación y Ejecución Local

### Requisitos Previos
- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [SQL Server](https://www.microsoft.com/sql-server) (LocalDB, Express o Developer)
- [Node.js 18+](https://nodejs.org/) y Angular CLI (`npm install -g @angular/cli`)

### 1. Inicializar la Base de Datos
Ejecuta el script `init_db.sql` en **SSMS** o mediante `sqlcmd`:
```bash
sqlcmd -S "(localdb)\MSSQLLocalDB" -i init_db.sql
```

### 2. Ejecutar el Back-end (.NET 10 Web API)
Verifica la cadena de conexión en `Exa_Bibli_Biblioteca.Api/appsettings.json` y levanta el servidor:
```bash
dotnet build Exa_Bibli_Biblioteca.slnx
dotnet run --project Exa_Bibli_Biblioteca.Api
```
La documentación interactiva de **Swagger UI** estará disponible en la ruta `/swagger` del puerto asignado en `launchSettings.json`.

### 3. Ejecutar el Front-end (Angular 18)
```bash
cd frontend
npm install
npm start
```
Abre **`http://localhost:4200`** en tu navegador.

---

## 📁 Estructura del Repositorio

```text
ExamenBiblioteca/
├── init_db.sql                            # Script DDL e inicialización SQL Server
├── Exa_Bibli_Biblioteca.slnx              # Solución .NET 10 Multicapa
├── Exa_Bibli_Biblioteca.Dominio/          # Entidades y DTOs tipados
├── Exa_Bibli_Biblioteca.AccesoDatos/      # DbContext, Repositorio Genérico y Unit of Work
├── Exa_Bibli_Biblioteca.LogicaNegocio/    # Servicios de dominio y perfiles AutoMapper
├── Exa_Bibli_Biblioteca.Utilitarios/      # Contrato estándar Respuesta<T>
├── Exa_Bibli_Biblioteca.Api/              # Controladores REST y configuración Swagger
└── frontend/                              # Cliente SPA Angular 18 + Bootstrap 5.3
```

---

## 👤 Autor

**Alexander Freckleton** ([@jeyfreck](https://github.com/jeyfreck))

## 📄 Licencia

Distribuido bajo la licencia [MIT](LICENSE).
