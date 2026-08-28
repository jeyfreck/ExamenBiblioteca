import { Routes } from '@angular/router';
import { CategoriasComponent } from './components/categorias/categorias.component';
import { AutoresComponent } from './components/autores/autores.component';
import { EditorialesComponent } from './components/editoriales/editoriales.component';
import { LibrosComponent } from './components/libros/libros.component';
import { SociosComponent } from './components/socios/socios.component';
import { PrestamosComponent } from './components/prestamos/prestamos.component';

export const routes: Routes = [
  { path: '', redirectTo: 'categorias', pathMatch: 'full' },
  { path: 'categorias', component: CategoriasComponent },
  { path: 'autores', component: AutoresComponent },
  { path: 'editoriales', component: EditorialesComponent },
  { path: 'libros', component: LibrosComponent },
  { path: 'socios', component: SociosComponent },
  { path: 'prestamos', component: PrestamosComponent },
  { path: '**', redirectTo: 'categorias' }
];
