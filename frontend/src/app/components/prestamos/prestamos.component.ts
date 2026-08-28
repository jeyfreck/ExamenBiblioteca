import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule, FormArray } from '@angular/forms';
import { PrestamoService } from '../../services/prestamo.service';
import { SocioService } from '../../services/socio.service';
import { LibroService } from '../../services/libro.service';
import { TPrestamo, TDetallePrestamo } from '../../models/prestamo.model';
import { TSocio } from '../../models/socio.model';
import { TLibro } from '../../models/libro.model';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="container pb-5">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2><i class="bi bi-clipboard-check text-primary me-2"></i>Gestión de Préstamos</h2>
        <button class="btn btn-primary" (click)="abrirModalCrear()">
          <i class="bi bi-plus-circle me-1"></i> Registrar Préstamo
        </button>
      </div>

      <div *ngIf="mensajeAlert" class="alert" [ngClass]="esErrorAlert ? 'alert-danger' : 'alert-success'" role="alert">
        {{ mensajeAlert }}
      </div>

      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center mb-3">
            <div class="col-md-6">
              <input type="text" class="form-control" placeholder="Buscar préstamo por socio o estado..." [(ngModel)]="filtroTexto" (ngModelChange)="filtrar()">
            </div>
            <div class="col-md-6 text-end text-muted">
              Total: {{ prestamosFiltrados.length }} registros
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover table-striped align-middle mb-0">
              <thead class="table-dark">
                <tr>
                  <th style="width: 60px;">ID</th>
                  <th>Socio</th>
                  <th>Fecha Préstamo</th>
                  <th>Fecha Devolución</th>
                  <th>Estado</th>
                  <th>Libros Prestados</th>
                  <th style="width: 140px;" class="text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let prestamo of prestamosFiltrados">
                  <td>{{ prestamo.prestamoId }}</td>
                  <td class="fw-bold">{{ prestamo.socioNombre || 'Socio #' + prestamo.socioId }}</td>
                  <td>{{ prestamo.fechaPrestamo | date:'dd/MM/yyyy' }}</td>
                  <td>{{ prestamo.fechaDevolucion ? (prestamo.fechaDevolucion | date:'dd/MM/yyyy') : 'Pendiente' }}</td>
                  <td>
                    <span class="badge" [ngClass]="{
                      'bg-warning text-dark': prestamo.estado === 'PRESTADO',
                      'bg-success': prestamo.estado === 'DEVUELTO',
                      'bg-secondary': prestamo.estado === 'CANCELADO'
                    }">
                      {{ prestamo.estado }}
                    </span>
                  </td>
                  <td>
                    <ul class="mb-0 ps-3 small">
                      <li *ngFor="let det of prestamo.detalles">
                        {{ det.libroTitulo || 'Libro #' + det.libroId }} (Cant: {{ det.cantidad }})
                      </li>
                    </ul>
                  </td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-warning me-1" (click)="abrirModalEditar(prestamo)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" (click)="abrirModalEliminar(prestamo)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="prestamosFiltrados.length === 0">
                  <td colspan="7" class="text-center text-muted py-4">No se encontraron préstamos.</td>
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
                {{ modoEdicion ? 'Editar Préstamo' : 'Registrar Préstamo' }}
              </h5>
              <button type="button" class="btn-close btn-close-white" (click)="cerrarModalForm()"></button>
            </div>
            <form [formGroup]="prestamoForm" (ngSubmit)="guardar()">
              <div class="modal-body">
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label fw-bold">Socio <span class="text-danger">*</span></label>
                    <select class="form-select" formControlName="socioId" [ngClass]="{'is-invalid': prestamoForm.get('socioId')?.invalid && prestamoForm.get('socioId')?.touched}">
                      <option value="">-- Seleccionar Socio --</option>
                      <option *ngFor="let s of socios" [value]="s.socioId">{{ s.nombre }} ({{ s.email || s.telefono || 'ID:' + s.socioId }})</option>
                    </select>
                    <div class="invalid-feedback" *ngIf="prestamoForm.get('socioId')?.errors?.['required']">
                      Debe seleccionar un socio.
                    </div>
                  </div>

                  <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold">Estado <span class="text-danger">*</span></label>
                    <select class="form-select" formControlName="estado">
                      <option value="PRESTADO">PRESTADO</option>
                      <option value="DEVUELTO">DEVUELTO</option>
                      <option value="CANCELADO">CANCELADO</option>
                    </select>
                  </div>

                  <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold">Fecha Devolución</label>
                    <input type="date" class="form-control" formControlName="fechaDevolucion">
                  </div>
                </div>

                <div class="d-flex justify-content-between align-items-center mt-3 mb-2">
                  <h6 class="fw-bold mb-0"><i class="bi bi-book me-1"></i> Detalle de Libros Solicitados</h6>
                  <button type="button" class="btn btn-sm btn-outline-success" (click)="agregarDetalle()">
                    <i class="bi bi-plus me-1"></i> Agregar Libro
                  </button>
                </div>

                <div formArrayName="detalles" class="mb-3">
                  <div *ngFor="let detGroup of detallesFormArray.controls; let i = index" [formGroupName]="i" class="row g-2 mb-2 align-items-center bg-light p-2 rounded">
                    <div class="col-md-8">
                      <select class="form-select form-select-sm" formControlName="libroId">
                        <option value="">-- Seleccionar Libro --</option>
                        <option *ngFor="let libro of libros" [value]="libro.libroId">
                          {{ libro.titulo }} (Stock: {{ libro.stock }})
                        </option>
                      </select>
                    </div>
                    <div class="col-md-3">
                      <input type="number" class="form-control form-control-sm" formControlName="cantidad" min="1" placeholder="Cantidad">
                    </div>
                    <div class="col-md-1 text-end">
                      <button type="button" class="btn btn-sm btn-outline-danger" (click)="quitarDetalle(i)" [disabled]="detallesFormArray.length <= 1">
                        <i class="bi bi-x-lg"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="cerrarModalForm()">Cancelar</button>
                <button type="submit" class="btn btn-primary" [disabled]="prestamoForm.invalid || guardando || detallesFormArray.length === 0">
                  <span *ngIf="guardando" class="spinner-border spinner-border-sm me-1"></span>
                  {{ modoEdicion ? 'Actualizar' : 'Guardar Préstamo' }}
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
              <p>¿Está seguro de que desea eliminar el préstamo #<strong>{{ prestamoSeleccionado?.prestamoId }}</strong> del socio <strong>{{ prestamoSeleccionado?.socioNombre }}</strong>?</p>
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
export class PrestamosComponent implements OnInit {
  prestamos: TPrestamo[] = [];
  prestamosFiltrados: TPrestamo[] = [];
  socios: TSocio[] = [];
  libros: TLibro[] = [];
  filtroTexto: string = '';

  prestamoForm: FormGroup;
  mostrarModalForm: boolean = false;
  modoEdicion: boolean = false;
  guardando: boolean = false;

  mostrarModalEliminar: boolean = false;
  prestamoSeleccionado: TPrestamo | null = null;
  eliminando: boolean = false;

  mensajeAlert: string = '';
  esErrorAlert: boolean = false;

  constructor(
    private prestamoService: PrestamoService,
    private socioService: SocioService,
    private libroService: LibroService,
    private fb: FormBuilder
  ) {
    this.prestamoForm = this.fb.group({
      prestamoId: [0],
      socioId: ['', [Validators.required]],
      estado: ['PRESTADO', [Validators.required]],
      fechaDevolucion: [''],
      detalles: this.fb.array([])
    });
  }

  get detallesFormArray(): FormArray {
    return this.prestamoForm.get('detalles') as FormArray;
  }

  ngOnInit(): void {
    this.cargarPrestamos();
    this.cargarCatalogos();
  }

  cargarPrestamos(): void {
    this.prestamoService.obtenerTodos().subscribe({
      next: (res) => {
        if (res.exito) {
          this.prestamos = res.datos || [];
          this.filtrar();
        } else {
          this.mostrarNotificacion(res.mensaje || 'Error al cargar préstamos', true);
        }
      },
      error: () => this.mostrarNotificacion('Error de conexión al cargar préstamos', true)
    });
  }

  cargarCatalogos(): void {
    this.socioService.obtenerTodos().subscribe(res => { if (res.exito) this.socios = res.datos; });
    this.libroService.obtenerTodos().subscribe(res => { if (res.exito) this.libros = res.datos; });
  }

  filtrar(): void {
    const txt = this.filtroTexto.toLowerCase().trim();
    if (!txt) {
      this.prestamosFiltrados = [...this.prestamos];
    } else {
      this.prestamosFiltrados = this.prestamos.filter(p =>
        (p.socioNombre && p.socioNombre.toLowerCase().includes(txt)) ||
        p.estado.toLowerCase().includes(txt)
      );
    }
  }

  crearDetalleGroup(libroId: number = 0, cantidad: number = 1): FormGroup {
    return this.fb.group({
      libroId: [libroId || '', [Validators.required]],
      cantidad: [cantidad, [Validators.required, Validators.min(1)]]
    });
  }

  agregarDetalle(): void {
    this.detallesFormArray.push(this.crearDetalleGroup());
  }

  quitarDetalle(index: number): void {
    if (this.detallesFormArray.length > 1) {
      this.detallesFormArray.removeAt(index);
    }
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.detallesFormArray.clear();
    this.prestamoForm.reset({
      prestamoId: 0,
      socioId: '',
      estado: 'PRESTADO',
      fechaDevolucion: ''
    });
    this.agregarDetalle();
    this.mostrarModalForm = true;
  }

  abrirModalEditar(prestamo: TPrestamo): void {
    this.modoEdicion = true;
    this.detallesFormArray.clear();

    const fDev = prestamo.fechaDevolucion ? new Date(prestamo.fechaDevolucion).toISOString().substring(0, 10) : '';

    this.prestamoForm.patchValue({
      prestamoId: prestamo.prestamoId,
      socioId: prestamo.socioId,
      estado: prestamo.estado,
      fechaDevolucion: fDev
    });

    if (prestamo.detalles && prestamo.detalles.length > 0) {
      prestamo.detalles.forEach(d => {
        this.detallesFormArray.push(this.crearDetalleGroup(d.libroId, d.cantidad));
      });
    } else {
      this.agregarDetalle();
    }

    this.mostrarModalForm = true;
  }

  cerrarModalForm(): void {
    this.mostrarModalForm = false;
  }

  guardar(): void {
    if (this.prestamoForm.invalid) return;

    this.guardando = true;
    const formVal = this.prestamoForm.value;

    const prestamoData: TPrestamo = {
      prestamoId: formVal.prestamoId,
      socioId: Number(formVal.socioId),
      fechaPrestamo: new Date().toISOString(),
      fechaDevolucion: formVal.fechaDevolucion ? new Date(formVal.fechaDevolucion).toISOString() : undefined,
      estado: formVal.estado,
      detalles: formVal.detalles.map((d: any) => ({
        libroId: Number(d.libroId),
        cantidad: Number(d.cantidad)
      }))
    };

    if (this.modoEdicion) {
      this.prestamoService.actualizar(prestamoData.prestamoId, prestamoData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Préstamo actualizado con éxito.');
            this.cerrarModalForm();
            this.cargarPrestamos();
            this.cargarCatalogos();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al actualizar el préstamo.', true);
        }
      });
    } else {
      this.prestamoService.crear(prestamoData).subscribe({
        next: (res) => {
          this.guardando = false;
          if (res.exito) {
            this.mostrarNotificacion('Préstamo registrado con éxito.');
            this.cerrarModalForm();
            this.cargarPrestamos();
            this.cargarCatalogos();
          } else {
            this.mostrarNotificacion(res.mensaje, true);
          }
        },
        error: () => {
          this.guardando = false;
          this.mostrarNotificacion('Error al registrar el préstamo.', true);
        }
      });
    }
  }

  abrirModalEliminar(prestamo: TPrestamo): void {
    this.prestamoSeleccionado = prestamo;
    this.mostrarModalEliminar = true;
  }

  cerrarModalEliminar(): void {
    this.mostrarModalEliminar = false;
    this.prestamoSeleccionado = null;
  }

  confirmarEliminar(): void {
    if (!this.prestamoSeleccionado) return;

    this.eliminando = true;
    this.prestamoService.eliminar(this.prestamoSeleccionado.prestamoId).subscribe({
      next: (res) => {
        this.eliminando = false;
        if (res.exito) {
          this.mostrarNotificacion('Préstamo eliminado con éxito.');
          this.cerrarModalEliminar();
          this.cargarPrestamos();
        } else {
          this.mostrarNotificacion(res.mensaje, true);
          this.cerrarModalEliminar();
        }
      },
      error: () => {
        this.eliminando = false;
        this.mostrarNotificacion('Error al eliminar el préstamo.', true);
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
