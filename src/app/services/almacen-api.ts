import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Almacen, AlmacenRequest } from '../models/almacen';

/** Consume /api/almacenes del backend: GET, POST, PUT y DELETE. */
@Injectable({ providedIn: 'root' })
export class AlmacenApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/almacenes`;

  listar(): Observable<Almacen[]> {
    return this.http.get<Almacen[]>(this.url);
  }

  obtener(id: number): Observable<Almacen> {
    return this.http.get<Almacen>(`${this.url}/${id}`);
  }

  crear(datos: AlmacenRequest): Observable<Almacen> {
    return this.http.post<Almacen>(this.url, datos);
  }

  actualizar(id: number, datos: AlmacenRequest): Observable<Almacen> {
    return this.http.put<Almacen>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
