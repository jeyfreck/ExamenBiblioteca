import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Respuesta } from '../models/respuesta.model';
import { TLibro } from '../models/libro.model';

@Injectable({
  providedIn: 'root'
})
export class LibroService {
  private apiUrl = 'http://localhost:5000/api/Libro';

  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<Respuesta<TLibro[]>> {
    return this.http.get<Respuesta<TLibro[]>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Respuesta<TLibro>> {
    return this.http.get<Respuesta<TLibro>>(`${this.apiUrl}/${id}`);
  }

  crear(libro: TLibro): Observable<Respuesta<TLibro>> {
    return this.http.post<Respuesta<TLibro>>(this.apiUrl, libro);
  }

  actualizar(id: number, libro: TLibro): Observable<Respuesta<TLibro>> {
    return this.http.put<Respuesta<TLibro>>(`${this.apiUrl}/${id}`, libro);
  }

  eliminar(id: number): Observable<Respuesta<boolean>> {
    return this.http.delete<Respuesta<boolean>>(`${this.apiUrl}/${id}`);
  }
}
