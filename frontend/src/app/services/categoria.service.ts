import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Respuesta } from '../models/respuesta.model';
import { TCategoria } from '../models/categoria.model';

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {
  private apiUrl = 'http://localhost:5000/api/Categoria';

  constructor(private http: HttpClient) {}

  obtenerTodas(): Observable<Respuesta<TCategoria[]>> {
    return this.http.get<Respuesta<TCategoria[]>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Respuesta<TCategoria>> {
    return this.http.get<Respuesta<TCategoria>>(`${this.apiUrl}/${id}`);
  }

  crear(categoria: TCategoria): Observable<Respuesta<TCategoria>> {
    return this.http.post<Respuesta<TCategoria>>(this.apiUrl, categoria);
  }

  actualizar(id: number, categoria: TCategoria): Observable<Respuesta<TCategoria>> {
    return this.http.put<Respuesta<TCategoria>>(`${this.apiUrl}/${id}`, categoria);
  }

  eliminar(id: number): Observable<Respuesta<boolean>> {
    return this.http.delete<Respuesta<boolean>>(`${this.apiUrl}/${id}`);
  }
}
