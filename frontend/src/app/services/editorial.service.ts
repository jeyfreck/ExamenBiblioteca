import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Respuesta } from '../models/respuesta.model';
import { TEditorial } from '../models/editorial.model';

@Injectable({
  providedIn: 'root'
})
export class EditorialService {
  private apiUrl = 'http://localhost:5000/api/Editoriales';

  constructor(private http: HttpClient) {}

  obtenerTodas(): Observable<Respuesta<TEditorial[]>> {
    return this.http.get<Respuesta<TEditorial[]>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Respuesta<TEditorial>> {
    return this.http.get<Respuesta<TEditorial>>(`${this.apiUrl}/${id}`);
  }

  crear(editorial: TEditorial): Observable<Respuesta<TEditorial>> {
    return this.http.post<Respuesta<TEditorial>>(this.apiUrl, editorial);
  }

  actualizar(id: number, editorial: TEditorial): Observable<Respuesta<TEditorial>> {
    return this.http.put<Respuesta<TEditorial>>(`${this.apiUrl}/${id}`, editorial);
  }

  eliminar(id: number): Observable<Respuesta<boolean>> {
    return this.http.delete<Respuesta<boolean>>(`${this.apiUrl}/${id}`);
  }
}
