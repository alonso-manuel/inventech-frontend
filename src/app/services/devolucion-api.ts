import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Devolucion, DevolucionRequest } from '../models/operaciones';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/devoluciones: listar y registrar. */
@Injectable({ providedIn: 'root' })
export class DevolucionApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/devoluciones`;

  buscar(filtro: { desde?: string | null; hasta?: string | null; page: number; size: number }): Observable<Pagina<Devolucion>> {
    return this.http.get<Pagina<Devolucion>>(this.url, { params: parametros(filtro) });
  }

  registrar(datos: DevolucionRequest): Observable<Devolucion> {
    return this.http.post<Devolucion>(this.url, datos);
  }
}
