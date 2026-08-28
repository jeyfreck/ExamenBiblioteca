import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { CategoriaService } from '../../services/categoria.service';
import { TCategoria } from '../../models/categoria.model';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="container pb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="bi bi-tags text-primary me-2"></i>Gestión de Categorías</h2>
        <button class="btn btn-primary" (click)="abrirModalCrear()">
          <i class="bi bi-plus-circle me-1"></i> Nueva Categoría
        </button>
      </div>

      <div *ngIf="mensajeAlert" class="alert" [ngClass]="esErrorAlert ? 'alert-danger' : 'alert-success'" role="alert">
        {{ mensajeAlert }}
      </div>

      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-6">
              <input type="text" class="form-control" placeholder="Buscar categoría por nombre..." [(ngModel)]="filtroTexto" (ngModelChange)="filtrar()">
            </div>
            <div class="col-md-6 text-end text-muted">
              Total: {{ categoriasFiltradas.length }} registros
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th style="width: 100px;">ID</th>
                  <th>Nombre</th>
                  <th style="width: 160px;" class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let cat of categoriasFiltradas">
                  <td>{{ cat.categoriaId }}</td>
                  <td class="fw-bold">{{ cat.nombre }}</td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="abrirModalEditar(cat)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="abrirModalEliminar(cat)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="categoriasFiltradas.length === 0">
                  <td colspan="3" class="text-center text-muted py-4">No se encontraron categorías.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Modal Crear / Editar -->
      <div class="modal fade show" tabindex="-1" [style.display]="mostrarModalForm ? 'block' : 'none'" style="background: rgba(0,0,0,0.5)">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header bg-primary text-white">
              <h5 class="modal-title">
                <i class="bi" [ngClass]="modoEdicion ? 'bi-pencil-square' : 'bi-plus-circle'"></i>
                {{ modoEdicion ? 'Editar Categoría' : 'Nueva Categoría' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalForm()"></button>
            </div>
            <form [formGroup]="categoriaForm" (ngSubmit)="guardar()">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label fw-bold">Nombre de la Categoría <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="nombre" [ngClass]="{'is-invalid': categoriaForm.get('nombre')?.invalid && categoriaForm.get('nombre')?.touched}">
                  <div class="invalid-feedback" *ngIf="categoriaForm.get('nombre')?.errors?.['required']">
                    El nombre es requerido.
                  </div>
                  <div class="invalid-feedback" *ngIf="categoriaForm.get('nombre')?.errors?.['minlength']">
                    El nombre debe tener al menos 3 caracteres.
                  </div>
                  <div class="invalid-feedback" *ngIf="categoriaForm.get('nombre')?.errors?.['maxlength']">
                    El nombre no puede exceder 100 caracteres.
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="cerrarModalForm()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="categoriaForm.invalid || guardando">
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
              <p>¿Está seguro de que desea eliminar la categoría <strong>{{ categoriaSeleccionada?.nombre }}</strong>?</p>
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
export class CategoriasComponent implements OnInit {
  categorias: TCategoria[] = [];
  categoriasFiltradas: TCategoria[] = [];
  filtroTexto: string = '';

  categoriaForm: FormGroup;
  mostrarModalForm: boolean = false;
  modoEdicion: boolean = false;
  guardando: boolean = false;

  mostrarModalEliminar: boolean = false;
  categoriaSeleccionada: TCategoria | null = null;
  eliminando: boolean = false;

  mensajeAlert: string = '';
  esErrorAlert: boolean = false;

  constructor(private categoriaService: CategoriaService, private fb: FormBuilder) {
    this.categoriaForm = this.fb.group({
      categoriaId: [0],
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]]
    });
  }

  ngOnInit(): void {
    this.cargarCategorias();
  }

  cargarCategorias(): void {
    this.categoriaService.obtenerTodas().subscribe({
      next: (res) => {
        if (res.exito) {
          this.categorias = res.datos || [];
          this.filtrar();
        } else {
          this.mostrarNotificacion(res.mensaje || 'Error al cargar categorías', true);
        }
      },
      error: (err) => this.mostrarNotificacion('Error de conexión al cargar categorías', true)
    });
  }

  filtrar(): void {
    const txt = this.filtroTexto.toLowerCase().trim();
    if (!txt) {
      this.categoriasFiltradas = [...this.categorias];
    } else {
      this.categoriasFiltradas = this.categorias.filter(c => c.nombre.toLowerCase().includes(txt));
    }
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.categoriaForm.reset({ categoriaId: 0, nombre: '' });
    this.mostrarModalForm = true;
  }

  abrirModalEditar(cat: TCategoria): void {
    this.modoEdicion = true;
    this.categoriaForm.patchValue({
      categoriaId: cat.categoriaId,
      nombre: cat.nombre
    });
    this.mostrarModalForm = true;
  }

  cerrarModalForm(): void {
    this.mostrarModalForm = false;
  }

  guardar(): void {
    if (this.categoriaForm.invalid) return;

    this.guardando = true;
    const catData: TCategoria = this.categoriaForm.value;

    if (this.modoEdicion) {
      this.categoriaService.actualizar(catData.categoriaId, catData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Categoría actualizada correctamente.');
            this.cerrarModalForm();
            this.cargarCategorias();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al actualizar la categoría.', true);
        }
      });
    } else {
      this.categoriaService.crear(catData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Categoría registrada correctamente.');
            this.cerrarModalForm();
            this.cargarCategorias();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al registrar la categoría.', true);
        }
      });
    }
  }

  abrirModalEliminar(cat: TCategoria): void {
    this.categoriaSeleccionada = cat;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar = false;
    this.categoriaSeleccionada = null;
  }

  confirmarEliminar(): void {
    if (!this.categoriaSeleccionada) return;

    this.eliminando = true;
    this.categoriaService.eliminar(this.categoriaSeleccionada.categoriaId).subscribe({
      next: (res) => {
        this.eliminando = false;
        if (res.exito) {
          this.mostrarNotificacion('Categoría eliminada con éxito.');
          this.cerrarModalEliminar();
          this.cargarCategorias();
        } else {
          this.mostrarNotificacion(res.mensaje, true);
          this.cerrarModalEliminar();
        }
      },
      error: () => {
        this.eliminando = false;
        this.mostrarNotificacion('Error al eliminar la categoría.', true);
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
