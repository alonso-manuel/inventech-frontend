import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { AjusteRequest, Dashboard, Movimiento } from '../models/operaciones';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/kardex, /api/ajustes y /api/dashboard. */
@Injectable({ providedIn: 'root' })
export class KardexApi {
  private readonly http = inject(HttpClient);

  kardex(filtro: { idProducto?: number | null; idAlmacen?: number | null; tipo?: string | null; desde?: string | null;
                   hasta?: string | null; page: number; size: number }): Observable<Pagina<Movimiento>> {
    return this.http.get<Pagina<Movimiento>>(`${API_URL}/kardex`, { params: parametros(filtro) });
  }

  excel(filtro: Omit<Parameters<KardexApi['kardex']>[0], 'page' | 'size'>): Observable<Blob> {
    return this.http.get(`${API_URL}/kardex/excel`, { params: parametros(filtro), responseType: 'blob' });
  }

  ajustar(datos: AjusteRequest): Observable<Movimiento> {
    return this.http.post<Movimiento>(`${API_URL}/ajustes`, datos);
  }

  dashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${API_URL}/dashboard`);
  }
}
