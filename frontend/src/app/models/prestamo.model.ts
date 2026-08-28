export interface TDetallePrestamo {
  detalleId?: number;
  prestamoId?: number;
  libroId: number;
  libroTitulo?: string;
  cantidad: number;
}

export interface TPrestamo {
  prestamoId: number;
  socioId: number;
  socioNombre?: string;
  fechaPrestamo: string;
  fechaDevolucion?: string;
  estado: string;
  detalles: TDetallePrestamo[];
}
