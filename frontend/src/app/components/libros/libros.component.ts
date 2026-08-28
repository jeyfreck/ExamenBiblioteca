import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { LibroService } from '../../services/libro.service';
import { CategoriaService } from '../../services/categoria.service';
import { EditorialService } from '../../services/editorial.service';
import { AutorService } from '../../services/autor.service';
import { TLibro } from '../../models/libro.model';
import { TCategoria } from '../../models/categoria.model';
import { TEditorial } from '../../models/editorial.model';
import { TAutor } from '../../models/autor.model';

@Component({
  selector: 'app-libros',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="container pb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="bi bi-journal-bookmark text-primary me-2"></i>Gestión de Libros</h2>
        <button class="btn btn-primary" (click)="abrirModalCrear()">
          <i class="bi bi-plus-circle me-1"></i> Nuevo Libro
        </button>
      </div>

      <div *ngIf="mensajeAlert" class="alert" [ngClass]="esErrorAlert ? 'alert-danger' : 'alert-success'" role="alert">
        {{ mensajeAlert }}
      </div>

      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-6">
              <input type="text" class="form-control" placeholder="Buscar libro por título, ISBN, categoría o editorial..." [(ngModel)]="filtroTexto" (ngModelChange)="filtrar()">
            </div>
            <div class="col-md-6 text-end text-muted">
              Total: {{ librosFiltrados.length }} registros
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th style="width: 60px;">ID</th>
                  <th>Título</th>
                  <th>ISBN</th>
                  <th>Categoría</th>
                  <th>Editorial</th>
                  <th class="text-center">Stock</th>
                  <th class="text-center">Estado</th>
                  <th style="width: 140px;" class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let libro of librosFiltrados">
                  <td>{{ libro.libroId }}</td>
                  <td class="fw-bold">{{ libro.titulo }}</td>
                  <td><code>{{ libro.isbn }}</code></td>
                  <td><span class="badge bg-info text-dark">{{ libro.categoriaNombre || 'Sin Categoría' }}</span></td>
                  <td>{{ libro.editorialNombre || 'Sin Editorial' }}</td>
                  <td class="text-center">
                    <span class="badge" [ngClass]="libro.stock > 0 ? 'bg-success' : 'bg-danger'">
                      {{ libro.stock }}
                    </span>
                  </td>
                  <td class="text-center">
                    <span class="badge" [ngClass]="libro.activo ? 'bg-success' : 'bg-secondary'">
                      {{ libro.activo ? 'Disponible' : 'Inactivo' }}
                    </span>
                  </td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="abrirModalEditar(libro)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="abrirModalEliminar(libro)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="librosFiltrados.length === 0">
                  <td colspan="8" class="text-center text-muted py-4">No se encontraron libros.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Modal Crear / Editar -->
      <div class="modal fade show" tabindex="-1" [style.display]="mostrarModalForm ? 'block' : 'none'" style="background: rgba(0,0,0,0.5)">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header bg-primary text-white">
              <h5 class="modal-title">
                <i class="bi" [ngClass]="modoEdicion ? 'bi-pencil-square' : 'bi-plus-circle'"></i>
                {{ modoEdicion ? 'Editar Libro' : 'Nuevo Libro' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalForm()"></button>
            </div>
            <form [formGroup]="libroForm" (ngSubmit)="guardar()">
              <div class="modal-body">
                <div class="row">
                  <div class="col-md-8 mb-3">
                    <label class="form-label fw-bold">Título del Libro <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" formControlName="titulo" [ngClass]="{'is-invalid': libroForm.get('titulo')?.invalid && libroForm.get('titulo')?.touched}">
                    <div class="invalid-feedback" *ngIf="libroForm.get('titulo')?.errors?.['required']">
                      El título es requerido.
                    </div>
                    <div class="invalid-feedback" *ngIf="libroForm.get('titulo')?.errors?.['maxlength']">
                      El título no puede exceder 200 caracteres.
                    </div>
                  </div>

                  <div class="col-md-4 mb-3">
                    <label class="form-label fw-bold">ISBN <span class="text-danger">*</span></label>
                    <input type="text" class="form-control" formControlName="isbn" [ngClass]="{'is-invalid': libroForm.get('isbn')?.invalid && libroForm.get('isbn')?.touched}">
                    <div class="invalid-feedback" *ngIf="libroForm.get('isbn')?.errors?.['required']">
                      El ISBN es requerido.
                    </div>
                    <div class="invalid-feedback" *ngIf="libroForm.get('isbn')?.errors?.['maxlength']">
                      El ISBN no puede exceder 20 caracteres.
                    </div>
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-5 mb-3">
                    <label class="form-label fw-bold">Categoría <span class="text-danger">*</span></label>
                    <select class="form-select" formControlName="categoriaId" [ngClass]="{'is-invalid': libroForm.get('categoriaId')?.invalid && libroForm.get('categoriaId')?.touched}">
                      <option value="">-- Seleccionar Categoría --</option>
                      <option *ngFor="let cat of categorias" [value]="cat.categoriaId">{{ cat.nombre }}</option>
                    </select>
                    <div class="invalid-feedback" *ngIf="libroForm.get('categoriaId')?.errors?.['required']">
                      Debe seleccionar una categoría.
                    </div>
                  </div>

                  <div class="col-md-5 mb-3">
                    <label class="form-label fw-bold">Editorial <span class="text-danger">*</span></label>
                    <select class="form-select" formControlName="editorialId" [ngClass]="{'is-invalid': libroForm.get('editorialId')?.invalid && libroForm.get('editorialId')?.touched}">
                      <option value="">-- Seleccionar Editorial --</option>
                      <option *ngFor="let ed of editoriales" [value]="ed.editorialId">{{ ed.nombre }}</option>
                    </select>
                    <div class="invalid-feedback" *ngIf="libroForm.get('editorialId')?.errors?.['required']">
                      Debe seleccionar una editorial.
                    </div>
                  </div>

                  <div class="col-md-2 mb-3">
                    <label class="form-label fw-bold">Stock <span class="text-danger">*</span></label>
                    <input type="number" class="form-control" formControlName="stock" min="0" [ngClass]="{'is-invalid': libroForm.get('stock')?.invalid && libroForm.get('stock')?.touched}">
                    <div class="invalid-feedback" *ngIf="libroForm.get('stock')?.errors?.['required'] || libroForm.get('stock')?.errors?.['min']">
                      Stock válido (>=0).
                    </div>
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold">Autores Asociados</label>
                  <div class="border rounded p-2" style="max-height: 140px; overflow-y: auto;">
                    <div class="form-check" *ngFor="let autor of autores">
                      <input class="form-check-input" type="checkbox" [id]="'autor_' + autor.autorId" [checked]="esAutorSeleccionado(autor.autorId)" (change)="toggleAutor(autor.autorId)">
                      <label class="form-check-label" [for]="'autor_' + autor.autorId">
                        {{ autor.nombre }} <span class="text-muted" *ngIf="autor.nacionalidad">({{ autor.nacionalidad }})</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div class="form-check mb-3">
                  <input type="checkbox" class="form-check-input" id="libroActivo" formControlName="activo">
                  <label class="form-check-label fw-bold" for="libroActivo">Libro Activo / Disponible</label>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="cerrarModalForm()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="libroForm.invalid || guardando">
                  <span *ngIf="guardando" class="spinner-border spinner-border-sm me-1"></span>
                  {{ modoEdicion ? 'Actualizar' : 'Guardar' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Modal Confirmar Eliminación -->
      <div class="modal fade show" tabindex="-1" [style.display]="mostrarModalEliminar ? 'block' : 'none'" style="background: rgba(0,0,0,0.5)">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header bg-danger text-white">
              <h5 class="modal-title"><i class="bi bi-exclamation-triangle-fill me-2"></i>Confirmar Eliminación</h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalEliminar()"></button>
            </div>
            <div class="modal-body">
              <p>¿Está seguro de que desea eliminar el libro <strong>{{ libroSeleccionado?.titulo }}</strong>?</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="cerrarModalEliminar()">Cancelar</button>
              <button type="button" class="btn btn-danger" (click)="confirmarEliminar()" [disabled]="eliminando">
                <span *ngIf="eliminando" class="spinner-border spinner-border-sm me-1"></span>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LibrosComponent implements OnInit {
  libros: TLibro[] = [];
  librosFiltrados: TLibro[] = [];
  categorias: TCategoria[] = [];
  editoriales: TEditorial[] = [];
  autores: TAutor[] = [];
  filtroTexto: string = '';

  libroForm: FormGroup;
  autoresSeleccionadosIds: number[] = [];
  mostrarModalForm: boolean = false;
  modoEdicion: boolean = false;
  guardando: boolean = false;

  mostrarModalEliminar: boolean = false;
  libroSeleccionado: TLibro | null = null;
  eliminando: boolean = false;

  mensajeAlert: string = '';
  esErrorAlert: boolean = false;

  constructor(
    private libroService: LibroService,
    private categoriaService: CategoriaService,
    private editorialService: EditorialService,
    private autorService: AutorService,
    private fb: FormBuilder
  ) {
    this.libroForm = this.fb.group({
      libroId: [0],
      titulo: ['', [Validators.required, Validators.maxLength(200)]],
      isbn: ['', [Validators.required, Validators.maxLength(20)]],
      stock: [1, [Validators.required, Validators.min(0)]],
      categoriaId: ['', [Validators.required]],
      editorialId: ['', [Validators.required]],
      activo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarLibros();
    this.cargarCatalogos();
  }

  cargarLibros(): void {
    this.libroService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.exito) {
          this.libros = res.datos || [];
          this.filtrar();
        } else {
          this.mostrarNotificacion(res.mensaje || 'Error al cargar libros', true);
        }
      },
      error: () => this.mostrarNotificacion('Error de conexión al cargar libros', true)
    });
  }

  cargarCatalogos(): void {
    this.categoriaService.obtenerTodas().subscribe(res => { if (res.exito) this.categorias = res.datos; });
    this.editorialService.obtenerTodas().subscribe(res => { if (res.exito) this.editoriales = res.datos; });
    this.autorService.obtenerTodos().subscribe(res => { if (res.exito) this.autores = res.datos; });
  }

  filtrar(): void {
    const txt = this.filtroTexto.toLowerCase().trim();
    if (!txt) {
      this.librosFiltrados = [...this.libros];
    } else {
      this.librosFiltrados = this.libros.filter(l =>
        l.titulo.toLowerCase().includes(txt) ||
        l.isbn.toLowerCase().includes(txt) ||
        (l.categoriaNombre && l.categoriaNombre.toLowerCase().includes(txt)) ||
        (l.editorialNombre && l.editorialNombre.toLowerCase().includes(txt))
      );
    }
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.autoresSeleccionadosIds = [];
    this.libroForm.reset({
      libroId: 0,
      titulo: '',
      isbn: '',
      stock: 1,
      categoriaId: '',
      editorialId: '',
      activo: true
    });
    this.mostrarModalForm = true;
  }

  abrirModalEditar(libro: TLibro): void {
    this.modoEdicion = true;
    this.autoresSeleccionadosIds = libro.autoresIds ? [...libro.autoresIds] : [];
    this.libroForm.patchValue({
      libroId: libro.libroId,
      titulo: libro.titulo,
      isbn: libro.isbn,
      stock: libro.stock,
      categoriaId: libro.categoriaId,
      editorialId: libro.editorialId,
      activo: libro.activo
    });
    this.mostrarModalForm = true;
  }

  cerrarModalForm(): void {
    this.mostrarModalForm = false;
  }

  esAutorSeleccionado(autorId: number): boolean {
    return this.autoresSeleccionadosIds.includes(autorId);
  }

  toggleAutor(autorId: number): void {
    const idx = this.autoresSeleccionadosIds.indexOf(autorId);
    if (idx > -1) {
      this.autoresSeleccionadosIds.splice(idx, 1);
    } else {
      this.autoresSeleccionadosIds.push(autorId);
    }
  }

  guardar(): void {
    if (this.libroForm.invalid) return;

    this.guardando = true;
    const formVal = this.libroForm.value;
    const libroData: TLibro = {
      ...formVal,
      categoriaId: Number(formVal.categoriaId),
      editorialId: Number(formVal.editorialId),
      autoresIds: [...this.autoresSeleccionadosIds]
    };

    if (this.modoEdicion) {
      this.libroService.actualizar(libroData.libroId, libroData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Libro actualizado con éxito.');
            this.cerrarModalForm();
            this.cargarLibros();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al actualizar el libro.', true);
        }
      });
    } else {
      this.libroService.crear(libroData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Libro registrado con éxito.');
            this.cerrarModalForm();
            this.cargarLibros();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al registrar el libro.', true);
        }
      });
    }
  }

  abrirModalEliminar(libro: TLibro): void {
    this.libroSeleccionado = libro;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar = false;
    this.libroSeleccionado = null;
  }

  confirmarEliminar(): void {
    if (!this.libroSeleccionado) return;

    this.eliminando = true;
    this.libroService.eliminar(this.libroSeleccionado.libroId).subscribe({
      next: (res) => {
        this.eliminando = false;
        if (res.exito) {
          this.mostrarNotificacion('Libro eliminado con éxito.');
          this.cerrarModalEliminar();
          this.cargarLibros();
        } else {
          this.mostrarNotificacion(res.mensaje, true);
          this.cerrarModalEliminar();
        }
      },
      error: () => {
        this.eliminando = false;
        this.mostrarNotificacion('Error al eliminar el libro.', true);
        this.cerrarModalEliminar();
      }
    });
  }

  mostrarNotificacion(msg: string, esError: boolean = false): void {
    this.mensajeAlert = msg;
    this.esErrorAlert = esError;
    setTimeout(() => { this.mensajeAlert = ''; }, 4000);
  }
}
