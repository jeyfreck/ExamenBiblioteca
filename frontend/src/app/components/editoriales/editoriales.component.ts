import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { EditorialService } from '../../services/editorial.service';
import { TEditorial } from '../../models/editorial.model';

@Component({
  selector: 'app-editoriales',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="container pb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="bi bi-building text-primary me-2"></i>Gestión de Editoriales</h2>
        <button class="btn btn-primary" (click)="abrirModalCrear()">
          <i class="bi bi-plus-circle me-1"></i> Nueva Editorial
        </button>
      </div>

      <div *ngIf="mensajeAlert" class="alert" [ngClass]="esErrorAlert ? 'alert-danger' : 'alert-success'" role="alert">
        {{ mensajeAlert }}
      </div>

      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-6">
              <input type="text" class="form-control" placeholder="Buscar editorial por nombre..." [(ngModel)]="filtroTexto" (ngModelChange)="filtrar()">
            </div>
            <div class="col-md-6 text-end text-muted">
              Total: {{ editorialesFiltradas.length }} registros
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th style="width: 80px;">ID</th>
                  <th>Nombre</th>
                  <th>Estado</th>
                  <th>Fecha Creación</th>
                  <th style="width: 160px;" class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let ed of editorialesFiltradas">
                  <td>{{ ed.editorialId }}</td>
                  <td class="fw-bold">{{ ed.nombre }}</td>
                  <td>
                    <span class="badge" [ngClass]="ed.activa ? 'bg-success' : 'bg-secondary'">
                      {{ ed.activa ? 'Activa' : 'Inactiva' }}
                    </span>
                  </td>
                  <td>{{ ed.creadoEn | date:'dd/MM/yyyy' }}</td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="abrirModalEditar(ed)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="abrirModalEliminar(ed)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="editorialesFiltradas.length === 0">
                  <td colspan="5" class="text-center text-muted py-4">No se encontraron editoriales.</td>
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
                {{ modoEdicion ? 'Editar Editorial' : 'Nueva Editorial' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalForm()"></button>
            </div>
            <form [formGroup]="editorialForm" (ngSubmit)="guardar()">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label fw-bold">Nombre de la Editorial <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="nombre" [ngClass]="{'is-invalid': editorialForm.get('nombre')?.invalid && editorialForm.get('nombre')?.touched}">
                  <div class="invalid-feedback" *ngIf="editorialForm.get('nombre')?.errors?.['required']">
                    El nombre es requerido.
                  </div>
                  <div class="invalid-feedback" *ngIf="editorialForm.get('nombre')?.errors?.['minlength']">
                    El nombre debe tener al menos 3 caracteres.
                  </div>
                  <div class="invalid-feedback" *ngIf="editorialForm.get('nombre')?.errors?.['maxlength']">
                    El nombre no puede exceder 150 caracteres.
                  </div>
                </div>

                <div class="form-check mb-3">
                  <input type="checkbox" class="form-check-input" id="activa" formControlName="activa">
                  <label class="form-check-label fw-bold" for="activa">Editorial Activa</label>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="cerrarModalForm()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="editorialForm.invalid || guardando">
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
              <p>¿Está seguro de que desea eliminar la editorial <strong>{{ editorialSeleccionada?.nombre }}</strong>?</p>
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
export class EditorialesComponent implements OnInit {
  editoriales: TEditorial[] = [];
  editorialesFiltradas: TEditorial[] = [];
  filtroTexto: string = '';

  editorialForm: FormGroup;
  mostrarModalForm: boolean = false;
  modoEdicion: boolean = false;
  guardando: boolean = false;

  mostrarModalEliminar: boolean = false;
  editorialSeleccionada: TEditorial | null = null;
  eliminando: boolean = false;

  mensajeAlert: string = '';
  esErrorAlert: boolean = false;

  constructor(private editorialService: EditorialService, private fb: FormBuilder) {
    this.editorialForm = this.fb.group({
      editorialId: [0],
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
      activa: [true]
    });
  }

  ngOnInit(): void {
    this.cargarEditoriales();
  }

  cargarEditoriales(): void {
    this.editorialService.obtenerTodas().subscribe({
      next: (res) => {
        if (res.exito) {
          this.editoriales = res.datos || [];
          this.filtrar();
        } else {
          this.mostrarNotificacion(res.mensaje || 'Error al cargar editoriales', true);
        }
      },
      error: () => this.mostrarNotificacion('Error de conexión al cargar editoriales', true)
    });
  }

  filtrar(): void {
    const txt = this.filtroTexto.toLowerCase().trim();
    if (!txt) {
      this.editorialesFiltradas = [...this.editoriales];
    } else {
      this.editorialesFiltradas = this.editoriales.filter(e => e.nombre.toLowerCase().includes(txt));
    }
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.editorialForm.reset({ editorialId: 0, nombre: '', activa: true });
    this.mostrarModalForm = true;
  }

  abrirModalEditar(ed: TEditorial): void {
    this.modoEdicion = true;
    this.editorialForm.patchValue({
      editorialId: ed.editorialId,
      nombre: ed.nombre,
      activa: ed.activa
    });
    this.mostrarModalForm = true;
  }

  cerrarModalForm(): void {
    this.mostrarModalForm = false;
  }

  guardar(): void {
    if (this.editorialForm.invalid) return;

    this.guardando = true;
    const edData: TEditorial = this.editorialForm.value;

    if (this.modoEdicion) {
      this.editorialService.actualizar(edData.editorialId, edData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Editorial actualizada con éxito.');
            this.cerrarModalForm();
            this.cargarEditoriales();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al actualizar la editorial.', true);
        }
      });
    } else {
      this.editorialService.crear(edData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Editorial registrada con éxito.');
            this.cerrarModalForm();
            this.cargarEditoriales();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al registrar la editorial.', true);
        }
      });
    }
  }

  abrirModalEliminar(ed: TEditorial): void {
    this.editorialSeleccionada = ed;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar = false;
    this.editorialSeleccionada = null;
  }

  confirmarEliminar(): void {
    if (!this.editorialSeleccionada) return;

    this.eliminando = true;
    this.editorialService.eliminar(this.editorialSeleccionada.editorialId).subscribe({
      next: (res) => {
        this.eliminando = false;
        if (res.exito) {
          this.mostrarNotificacion('Editorial eliminada con éxito.');
          this.cerrarModalEliminar();
          this.cargarEditoriales();
        } else {
          this.mostrarNotificacion(res.mensaje, true);
          this.cerrarModalEliminar();
        }
      },
      error: () => {
        this.eliminando = false;
        this.mostrarNotificacion('Error al eliminar la editorial.', true);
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
