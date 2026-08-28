import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { SocioService } from '../../services/socio.service';
import { TSocio } from '../../models/socio.model';

@Component({
  selector: 'app-socios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="container pb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="bi bi-people text-primary me-2"></i>Gestión de Socios</h2>
        <button class="btn btn-primary" (click)="abrirModalCrear()">
          <i class="bi bi-plus-circle me-1"></i> Nuevo Socio
        </button>
      </div>

      <div *ngIf="mensajeAlert" class="alert" [ngClass]="esErrorAlert ? 'alert-danger' : 'alert-success'" role="alert">
        {{ mensajeAlert }}
      </div>

      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-6">
              <input type="text" class="form-control" placeholder="Buscar socio por nombre, email o teléfono..." [(ngModel)]="filtroTexto" (ngModelChange)="filtrar()">
            </div>
            <div class="col-md-6 text-end text-muted">
              Total: {{ sociosFiltrados.length }} registros
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th style="width: 70px;">ID</th>
                  <th>Nombre</th>
                  <th>Correo Electrónico</th>
                  <th>Teléfono</th>
                  <th>Estado</th>
                  <th>Fecha Registro</th>
                  <th style="width: 140px;" class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let socio of sociosFiltrados">
                  <td>{{ socio.socioId }}</td>
                  <td class="fw-bold">{{ socio.nombre }}</td>
                  <td>{{ socio.email || 'N/A' }}</td>
                  <td>{{ socio.telefono || 'N/A' }}</td>
                  <td>
                    <span class="badge" [ngClass]="socio.activo ? 'bg-success' : 'bg-secondary'">
                      {{ socio.activo ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td>{{ socio.fechaRegistro | date:'dd/MM/yyyy' }}</td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="abrirModalEditar(socio)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="abrirModalEliminar(socio)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="sociosFiltrados.length === 0">
                  <td colspan="7" class="text-center text-muted py-4">No se encontraron socios.</td>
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
                {{ modoEdicion ? 'Editar Socio' : 'Nuevo Socio' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalForm()"></button>
            </div>
            <form [formGroup]="socioForm" (ngSubmit)="guardar()">
              <div class="modal-body">
                <div class="mb-3">
                  <label class="form-label fw-bold">Nombre Completo <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="nombre" [ngClass]="{'is-invalid': socioForm.get('nombre')?.invalid && socioForm.get('nombre')?.touched}">
                  <div class="invalid-feedback" *ngIf="socioForm.get('nombre')?.errors?.['required']">
                    El nombre es requerido.
                  </div>
                  <div class="invalid-feedback" *ngIf="socioForm.get('nombre')?.errors?.['minlength']">
                    El nombre debe tener al menos 3 caracteres.
                  </div>
                  <div class="invalid-feedback" *ngIf="socioForm.get('nombre')?.errors?.['maxlength']">
                    El nombre no puede exceder 150 caracteres.
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold">Correo Electrónico</label>
                  <input type="email" class="form-control" formControlName="email" [ngClass]="{'is-invalid': socioForm.get('email')?.invalid && socioForm.get('email')?.touched}">
                  <div class="invalid-feedback" *ngIf="socioForm.get('email')?.errors?.['email']">
                    Ingrese un correo electrónico válido.
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label fw-bold">Teléfono</label>
                  <input type="text" class="form-control" formControlName="telefono" placeholder="e.g. 8888-9999" [ngClass]="{'is-invalid': socioForm.get('telefono')?.invalid && socioForm.get('telefono')?.touched}">
                  <div class="invalid-feedback" *ngIf="socioForm.get('telefono')?.errors?.['maxlength']">
                    El teléfono no puede exceder 25 caracteres.
                  </div>
                </div>

                <div class="form-check mb-3">
                  <input type="checkbox" class="form-check-input" id="socioActivo" formControlName="activo">
                  <label class="form-check-label fw-bold" for="socioActivo">Socio Activo</label>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="cerrarModalForm()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="socioForm.invalid || guardando">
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
              <p>¿Está seguro de que desea eliminar al socio <strong>{{ socioSeleccionado?.nombre }}</strong>?</p>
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
export class SociosComponent implements OnInit {
  socios: TSocio[] = [];
  sociosFiltrados: TSocio[] = [];
  filtroTexto: string = '';

  socioForm: FormGroup;
  mostrarModalForm: boolean = false;
  modoEdicion: boolean = false;
  guardando: boolean = false;

  mostrarModalEliminar: boolean = false;
  socioSeleccionado: TSocio | null = null;
  eliminando: boolean = false;

  mensajeAlert: string = '';
  esErrorAlert: boolean = false;

  constructor(private socioService: SocioService, private fb: FormBuilder) {
    this.socioForm = this.fb.group({
      socioId: [0],
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(150)]],
      email: ['', [Validators.email]],
      telefono: ['', [Validators.maxLength(25)]],
      activo: [true]
    });
  }

  ngOnInit(): void {
    this.cargarSocios();
  }

  cargarSocios(): void {
    this.socioService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.exito) {
          this.socios = res.datos || [];
          this.filtrar();
        } else {
          this.mostrarNotificacion(res.mensaje || 'Error al cargar socios', true);
        }
      },
      error: () => this.mostrarNotificacion('Error de conexión al cargar socios', true)
    });
  }

  filtrar(): void {
    const txt = this.filtroTexto.toLowerCase().trim();
    if (!txt) {
      this.sociosFiltrados = [...this.socios];
    } else {
      this.sociosFiltrados = this.socios.filter(s =>
        s.nombre.toLowerCase().includes(txt) ||
        (s.email && s.email.toLowerCase().includes(txt)) ||
        (s.telefono && s.telefono.toLowerCase().includes(txt))
      );
    }
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.socioForm.reset({ socioId: 0, nombre: '', email: '', telefono: '', activo: true });
    this.mostrarModalForm = true;
  }

  abrirModalEditar(socio: TSocio): void {
    this.modoEdicion = true;
    this.socioForm.patchValue({
      socioId: socio.socioId,
      nombre: socio.nombre,
      email: socio.email || '',
      telefono: socio.telefono || '',
      activo: socio.activo
    });
    this.mostrarModalForm = true;
  }

  cerrarModalForm(): void {
    this.mostrarModalForm = false;
  }

  guardar(): void {
    if (this.socioForm.invalid) return;

    this.guardando = true;
    const socioData: TSocio = this.socioForm.value;

    if (this.modoEdicion) {
      this.socioService.actualizar(socioData.socioId, socioData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Socio actualizado con éxito.');
            this.cerrarModalForm();
            this.cargarSocios();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al actualizar el socio.', true);
        }
      });
    } else {
      this.socioService.crear(socioData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Socio registrado con éxito.');
            this.cerrarModalForm();
            this.cargarSocios();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al registrar el socio.', true);
        }
      });
    }
  }

  abrirModalEliminar(socio: TSocio): void {
    this.socioSeleccionado = socio;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar = false;
    this.socioSeleccionado = null;
  }

  confirmarEliminar(): void {
    if (!this.socioSeleccionado) return;

    this.eliminando = true;
    this.socioService.eliminar(this.socioSeleccionado.socioId).subscribe({
      next: (res) => {
        this.eliminando = false;
        if (res.exito) {
          this.mostrarNotificacion('Socio eliminado con éxito.');
          this.cerrarModalEliminar();
          this.cargarSocios();
        } else {
          this.mostrarNotificacion(res.mensaje, true);
          this.cerrarModalEliminar();
        }
      },
      error: () => {
        this.eliminando = false;
        this.mostrarNotificacion('Error al eliminar el socio.', true);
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
