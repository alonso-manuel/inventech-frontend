import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Proveedor, ProveedorRequest, TipoComprobante } from '../models/almacen';
import { parametros } from '../shared/parametros';

/** Consume /api/proveedores (GET, POST, PUT y DELETE) y /api/tipos-comprobante. */
@Injectable({ providedIn: 'root' })
export class ProveedorApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/proveedores`;

  listar(texto?: string | null): Observable<Proveedor[]> {
    return this.http.get<Proveedor[]>(this.url, { params: parametros({ texto }) });
  }

  obtener(id: number): Observable<Proveedor> {
    return this.http.get<Proveedor>(`${this.url}/${id}`);
  }

  crear(datos: ProveedorRequest): Observable<Proveedor> {
    return this.http.post<Proveedor>(this.url, datos);
  }

  actualizar(id: number, datos: ProveedorRequest): Observable<Proveedor> {
    return this.http.put<Proveedor>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  tiposComprobante(): Observable<TipoComprobante[]> {
    return this.http.get<TipoComprobante[]>(`${API_URL}/tipos-comprobante`);
  }
}
