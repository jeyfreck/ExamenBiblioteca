import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { AutorService } from '../../services/autor.service';
import { TAutor } from '../../models/autor.model';

@Component({
  selector: 'app-autores',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="container pb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="bi bi-person-lines-fill text-primary me-2"></i>Gestión de Autores</h2>
        <button class="btn btn-primary" (click)="abrirModalCrear()">
          <i class="bi bi-plus-circle me-1"></i> Nuevo Autor
        </button>
      </div>

      <div *ngIf="mensajeAlert" class="alert" [ngClass]="esErrorAlert ? 'alert-danger' : 'alert-success'" role="alert">
        {{ mensajeAlert }}
      </div>

      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-6">
              <input type="text" class="form-control" placeholder="Buscar autor por nombre o nacionalidad..." [(ngModel)]="filtroTexto" (ngModelChange)="filtrar()">
            </div>
            <div class="col-md-6 text-end text-muted">
              Total: {{ autoresFiltrados.length }} registros
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th style="width: 80px;">ID</th>
                  <th>Nombre</th>
                  <th>Nacionalidad</th>
                  <th>Fecha Registro</th>
                  <th style="width: 160px;" class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let autor of autoresFiltrados">
                  <td>{{ autor.autorId }}</td>
                  <td class="fw-bold">{{ autor.nombre }}</td>
                  <td>{{ autor.nacionalidad || 'N/A' }}</td>
                  <td>{{ autor.fechaRegistro | date:'dd/MM/yyyy' }}</td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="abrirModalEditar(autor)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="abrirModalEliminar(autor)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="autoresFiltrados.length === 0">
                  <td colspan="5" class="text-center text-muted py-4">No se encontraron autores.</td>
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
                {{ modoEdicion ? 'Editar Autor' : 'Nuevo Autor' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalForm()"></button>
            </div>
            <form [formGroup]="autorForm" (ngSubmit)="guardar()">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label fw-bold">Nombre del Autor <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="nombre" [ngClass]="{'is-invalid': autorForm.get('nombre')?.invalid && autorForm.get('nombre')?.touched}">
                  <div class="invalid-feedback" *ngIf="autorForm.get('nombre')?.errors?.['required']">
                    El nombre es requerido.
                  </div>
                  <div class="invalid-feedback" *ngIf="autorForm.get('nombre')?.errors?.['minlength']">
                    El nombre debe tener al menos 3 caracteres.
                  </div>
                  <div class="invalid-feedback" *ngIf="autorForm.get('nombre')?.errors?.['maxlength']">
                    El nombre no puede exceder 150 caracteres.
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold">Nacionalidad</label>
                  <input type="text" class="form-control" formControlName="nacionalidad" [ngClass]="{'is-invalid': autorForm.get('nacionalidad')?.invalid && autorForm.get('nacionalidad')?.touched}">
                  <div class="invalid-feedback" *ngIf="autorForm.get('nacionalidad')?.errors?.['maxlength']">
                    La nacionalidad no puede exceder 100 caracteres.
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="cerrarModalForm()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="autorForm.invalid || guardando">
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
              <p>¿Está seguro de que desea eliminar al autor <strong>{{ autorSeleccionado?.nombre }}</strong>?</p>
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
export class AutoresComponent implements OnInit {
  autores: TAutor[] = [];
  autoresFiltrados: TAutor[] = [];
  filtroTexto: string = '';

  autorForm: FormGroup;
  mostrarModalForm: boolean = false;
  modoEdicion: boolean = false;
  guardando: boolean = false;

  mostrarModalEliminar: boolean = false;
  autorSeleccionado: TAutor | null = null;
  eliminando: boolean = false;

  mensajeAlert: string = '';
  esErrorAlert: boolean = false;

  constructor(private autorService: AutorService, private fb: FormBuilder) {
    this.autorForm = this.fb.group({
      autorId: [0],
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
      nacionalidad: ['', [Validators.maxLength(100)]]
    });
  }

  ngOnInit(): void {
    this.cargarAutores();
  }

  cargarAutores(): void {
    this.autorService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.exito) {
          this.autores = res.datos || [];
          this.filtrar();
        } else {
          this.mostrarNotificacion(res.mensaje || 'Error al cargar autores', true);
        }
      },
      error: () => this.mostrarNotificacion('Error de conexión al cargar autores', true)
    });
  }

  filtrar(): void {
    const txt = this.filtroTexto.toLowerCase().trim();
    if (!txt) {
      this.autoresFiltrados = [...this.autores];
    } else {
      this.autoresFiltrados = this.autores.filter(a =>
        a.nombre.toLowerCase().includes(txt) ||
        (a.nacionalidad && a.nacionalidad.toLowerCase().includes(txt))
      );
    }
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.autorForm.reset({ autorId: 0, nombre: '', nacionalidad: '' });
    this.mostrarModalForm = true;
  }

  abrirModalEditar(autor: TAutor): void {
    this.modoEdicion = true;
    this.autorForm.patchValue({
      autorId: autor.autorId,
      nombre: autor.nombre,
      nacionalidad: autor.nacionalidad || ''
    });
    this.mostrarModalForm = true;
  }

  cerrarModalForm(): void {
    this.mostrarModalForm = false;
  }

  guardar(): void {
    if (this.autorForm.invalid) return;

    this.guardando = true;
    const autorData: TAutor = this.autorForm.value;

    if (this.modoEdicion) {
      this.autorService.actualizar(autorData.autorId, autorData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Autor actualizado con éxito.');
            this.cerrarModalForm();
            this.cargarAutores();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al actualizar el autor.', true);
        }
      });
    } else {
      this.autorService.crear(autorData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Autor registrado con éxito.');
            this.cerrarModalForm();
            this.cargarAutores();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al registrar el autor.', true);
        }
      });
    }
  }

  abrirModalEliminar(autor: TAutor): void {
    this.autorSeleccionado = autor;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar = false;
    this.autorSeleccionado = null;
  }

  confirmarEliminar(): void {
    if (!this.autorSeleccionado) return;

    this.eliminando = true;
    this.autorService.eliminar(this.autorSeleccionado.autorId).subscribe({
      next: (res) => {
        this.eliminando = false;
        if (res.exito) {
          this.mostrarNotificacion('Autor eliminado con éxito.');
          this.cerrarModalEliminar();
          this.cargarAutores();
        } else {
          this.mostrarNotificacion(res.mensaje, true);
          this.cerrarModalEliminar();
        }
      },
      error: () => {
        this.eliminando = false;
        this.mostrarNotificacion('Error al eliminar el autor.', true);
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
