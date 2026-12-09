import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Salida, SalidaRequest, SalidaResumen } from '../models/operaciones';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/salidas: listar, detalle, registrar (POST) y anular (PUT). */
@Injectable({ providedIn: 'root' })
export class SalidaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/salidas`;

  buscar(filtro: { tipo?: string | null; estado?: string | null; idAlmacen?: number | null; desde?: string | null;
                   hasta?: string | null; page: number; size: number }): Observable<Pagina<SalidaResumen>> {
    return this.http.get<Pagina<SalidaResumen>>(this.url, { params: parametros(filtro) });
  }

  obtener(id: number): Observable<Salida> {
    return this.http.get<Salida>(`${this.url}/${id}`);
  }

  registrar(datos: SalidaRequest): Observable<Salida> {
    return this.http.post<Salida>(this.url, datos);
  }

  anular(id: number, motivo: string): Observable<Salida> {
    return this.http.put<Salida>(`${this.url}/${id}/anular`, { motivo });
  }
}
