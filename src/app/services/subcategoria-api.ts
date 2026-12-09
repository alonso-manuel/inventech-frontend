import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Subcategoria, SubcategoriaRequest } from '../models/catalogo';
import { parametros } from '../shared/parametros';

/** Consume /api/subcategorias del backend: GET, POST, PUT y DELETE. */
@Injectable({ providedIn: 'root' })
export class SubcategoriaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/subcategorias`;

  /** Lista todas o solo las de una categoría. */
  listar(idCategoria?: number | null): Observable<Subcategoria[]> {
    return this.http.get<Subcategoria[]>(this.url, { params: parametros({ idCategoria }) });
  }

  /** Detalle con la plantilla de características. */
  obtener(id: number): Observable<Subcategoria> {
    return this.http.get<Subcategoria>(`${this.url}/${id}`);
  }

  crear(datos: SubcategoriaRequest): Observable<Subcategoria> {
    return this.http.post<Subcategoria>(this.url, datos);
  }

  actualizar(id: number, datos: SubcategoriaRequest): Observable<Subcategoria> {
    return this.http.put<Subcategoria>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
