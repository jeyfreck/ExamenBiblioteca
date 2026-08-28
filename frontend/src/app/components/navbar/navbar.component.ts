import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
      <div class="container">
        <a class="navbar-brand fw-bold" routerLink="/">
          <i class="bi bi-book-half me-2"></i>Examen Biblioteca IV
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/categorias" routerLinkActive="active">
                <i class="bi bi-tags me-1"></i> Categorías
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/autores" routerLinkActive="active">
                <i class="bi bi-person-lines-fill me-1"></i> Autores
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/editoriales" routerLinkActive="active">
                <i class="bi bi-building me-1"></i> Editoriales
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/libros" routerLinkActive="active">
                <i class="bi bi-journal-bookmark me-1"></i> Libros
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/socios" routerLinkActive="active">
                <i class="bi bi-people me-1"></i> Socios
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/prestamos" routerLinkActive="active">
                <i class="bi bi-clipboard-check me-1"></i> Préstamos
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {}
