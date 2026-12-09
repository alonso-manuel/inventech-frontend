import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { FiltroProductos, Producto, ProductoRequest, ProductoResumen } from '../models/catalogo';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/productos del backend: GET (paginado y detalle), POST, PUT y DELETE. */
@Injectable({ providedIn: 'root' })
export class ProductoApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/productos`;

  buscar(filtro: FiltroProductos): Observable<Pagina<ProductoResumen>> {
    return this.http.get<Pagina<ProductoResumen>>(this.url, { params: parametros({ ...filtro }) });
  }

  obtener(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.url}/${id}`);
  }

  crear(datos: ProductoRequest): Observable<Producto> {
    return this.http.post<Producto>(this.url, datos);
  }

  actualizar(id: number, datos: ProductoRequest): Observable<Producto> {
    return this.http.put<Producto>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
