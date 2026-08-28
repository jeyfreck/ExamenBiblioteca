import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Respuesta } from '../models/respuesta.model';
import { TPrestamo } from '../models/prestamo.model';

@Injectable({
  providedIn: 'root'
})
export class PrestamoService {
  private apiUrl = 'http://localhost:5000/api/Prestamo';

  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<Respuesta<TPrestamo[]>> {
    return this.http.get<Respuesta<TPrestamo[]>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Respuesta<TPrestamo>> {
    return this.http.get<Respuesta<TPrestamo>>(`${this.apiUrl}/${id}`);
  }

  crear(prestamo: TPrestamo): Observable<Respuesta<TPrestamo>> {
    return this.http.post<Respuesta<TPrestamo>>(this.apiUrl, prestamo);
  }

  actualizar(id: number, prestamo: TPrestamo): Observable<Respuesta<TPrestamo>> {
    return this.http.put<Respuesta<TPrestamo>>(`${this.apiUrl}/${id}`, prestamo);
  }

  eliminar(id: number): Observable<Respuesta<boolean>> {
    return this.http.delete<Respuesta<boolean>>(`${this.apiUrl}/${id}`);
  }
}
