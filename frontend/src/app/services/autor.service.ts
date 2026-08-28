import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Respuesta } from '../models/respuesta.model';
import { TAutor } from '../models/autor.model';

@Injectable({
  providedIn: 'root'
})
export class AutorService {
  private apiUrl = 'http://localhost:5000/api/Autores';

  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<Respuesta<TAutor[]>> {
    return this.http.get<Respuesta<TAutor[]>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Respuesta<TAutor>> {
    return this.http.get<Respuesta<TAutor>>(`${this.apiUrl}/${id}`);
  }

  crear(autor: TAutor): Observable<Respuesta<TAutor>> {
    return this.http.post<Respuesta<TAutor>>(this.apiUrl, autor);
  }

  actualizar(id: number, autor: TAutor): Observable<Respuesta<TAutor>> {
    return this.http.put<Respuesta<TAutor>>(`${this.apiUrl}/${id}`, autor);
  }

  eliminar(id: number): Observable<Respuesta<boolean>> {
    return this.http.delete<Respuesta<boolean>>(`${this.apiUrl}/${id}`);
  }
}
