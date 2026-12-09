import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Pagina } from '../models/pagina';
import { Auditoria } from '../models/usuario';
import { parametros } from '../shared/parametros';

/** Consume GET /api/auditoria (ADMIN y AUDITOR). */
@Injectable({ providedIn: 'root' })
export class AuditoriaApi {
  private readonly http = inject(HttpClient);

  buscar(filtro: { accion?: string | null; desde?: string | null; hasta?: string | null; page: number; size: number }):
    Observable<Pagina<Auditoria>> {
    return this.http.get<Pagina<Auditoria>>(`${API_URL}/auditoria`, { params: parametros(filtro) });
  }
}
