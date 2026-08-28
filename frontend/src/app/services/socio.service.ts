import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Respuesta } from '../models/respuesta.model';
import { TSocio } from '../models/socio.model';

@Injectable({
  providedIn: 'root'
})
export class SocioService {
  private apiUrl = 'http://localhost:5000/api/Socio';

  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<Respuesta<TSocio[]>> {
    return this.http.get<Respuesta<TSocio[]>>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Respuesta<TSocio>> {
    return this.http.get<Respuesta<TSocio>>(`${this.apiUrl}/${id}`);
  }

  crear(socio: TSocio): Observable<Respuesta<TSocio>> {
    return this.http.post<Respuesta<TSocio>>(this.apiUrl, socio);
  }

  actualizar(id: number, socio: TSocio): Observable<Respuesta<TSocio>> {
    return this.http.put<Respuesta<TSocio>>(`${this.apiUrl}/${id}`, socio);
  }

  eliminar(id: number): Observable<Respuesta<boolean>> {
    return this.http.delete<Respuesta<boolean>>(`${this.apiUrl}/${id}`);
  }
}
