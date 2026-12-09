import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Traslado, TrasladoRequest, TrasladoResumen } from '../models/operaciones';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/traslados: listar, detalle y registrar. */
@Injectable({ providedIn: 'root' })
export class TrasladoApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/traslados`;

  buscar(filtro: { idAlmacen?: number | null; desde?: string | null; hasta?: string | null; page: number; size: number }):
    Observable<Pagina<TrasladoResumen>> {
    return this.http.get<Pagina<TrasladoResumen>>(this.url, { params: parametros(filtro) });
  }

  obtener(id: number): Observable<Traslado> {
    return this.http.get<Traslado>(`${this.url}/${id}`);
  }

  registrar(datos: TrasladoRequest): Observable<Traslado> {
    return this.http.post<Traslado>(this.url, datos);
  }
}
