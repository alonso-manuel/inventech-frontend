import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Inventario } from '../models/almacen';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume GET /api/inventario (stock por producto y almacén). */
@Injectable({ providedIn: 'root' })
export class InventarioApi {
  private readonly http = inject(HttpClient);

  buscar(filtro: {
    idAlmacen?: number | null;
    idProducto?: number | null;
    texto?: string | null;
    soloConStock?: boolean;
    page?: number;
    size?: number;
  }): Observable<Pagina<Inventario>> {
    return this.http.get<Pagina<Inventario>>(`${API_URL}/inventario`, { params: parametros(filtro) });
  }
}
