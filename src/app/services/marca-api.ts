import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Marca, MarcaRequest } from '../models/catalogo';

/** Consume /api/marcas del backend: GET, POST, PUT y DELETE. */
@Injectable({ providedIn: 'root' })
export class MarcaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/marcas`;

  listar(): Observable<Marca[]> {
    return this.http.get<Marca[]>(this.url);
  }

  obtener(id: number): Observable<Marca> {
    return this.http.get<Marca>(`${this.url}/${id}`);
  }

  crear(datos: MarcaRequest): Observable<Marca> {
    return this.http.post<Marca>(this.url, datos);
  }

  actualizar(id: number, datos: MarcaRequest): Observable<Marca> {
    return this.http.put<Marca>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
