import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Compra, CompraRequest, CompraResumen } from '../models/operaciones';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/compras: listar, detalle, registrar (POST) y anular (PUT). */
@Injectable({ providedIn: 'root' })
export class CompraApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/compras`;

  buscar(filtro: { idProveedor?: number | null; estado?: string | null; desde?: string | null; hasta?: string | null;
                   page: number; size: number }): Observable<Pagina<CompraResumen>> {
    return this.http.get<Pagina<CompraResumen>>(this.url, { params: parametros(filtro) });
  }

  obtener(id: number): Observable<Compra> {
    return this.http.get<Compra>(`${this.url}/${id}`);
  }

  registrar(datos: CompraRequest): Observable<Compra> {
    return this.http.post<Compra>(this.url, datos);
  }

  anular(id: number, motivo: string): Observable<Compra> {
    return this.http.put<Compra>(`${this.url}/${id}/anular`, { motivo });
  }
}
