export interface TLibro {
  libroId: number;
  titulo: string;
  isbn: string;
  stock: number;
  categoriaId: number;
  categoriaNombre?: string;
  editorialId: number;
  editorialNombre?: string;
  activo: boolean;
  creadoEn?: string;
  autoresIds: number[];
  autoresNombres?: string[];
}
