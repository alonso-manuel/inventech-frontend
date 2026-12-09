import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Inventario } from '../models/almacen';
import { StockBajo, UnidadSerie } from '../models/operaciones';
import { Pagina } from '../models/pagina';
import { parametros } from '../shared/parametros';

/** Consume /api/inventario, /api/inventario/alertas y /api/unidades (solo lectura). */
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

  alertas(): Observable<StockBajo[]> {
    return this.http.get<StockBajo[]>(`${API_URL}/inventario/alertas`);
  }

  unidades(filtro: {
    idProducto?: number | null;
    idAlmacen?: number | null;
    estado?: string | null;
    serie?: string | null;
    page?: number;
    size?: number;
  }): Observable<Pagina<UnidadSerie>> {
    return this.http.get<Pagina<UnidadSerie>>(`${API_URL}/unidades`, { params: parametros(filtro) });
  }
}
