import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Caracteristica, CaracteristicaRequest } from '../models/catalogo';

/** Consume /api/caracteristicas del backend: GET, POST, PUT y DELETE. */
@Injectable({ providedIn: 'root' })
export class CaracteristicaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/caracteristicas`;

  listar(): Observable<Caracteristica[]> {
    return this.http.get<Caracteristica[]>(this.url);
  }

  obtener(id: number): Observable<Caracteristica> {
    return this.http.get<Caracteristica>(`${this.url}/${id}`);
  }

  crear(datos: CaracteristicaRequest): Observable<Caracteristica> {
    return this.http.post<Caracteristica>(this.url, datos);
  }

  actualizar(id: number, datos: CaracteristicaRequest): Observable<Caracteristica> {
    return this.http.put<Caracteristica>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
