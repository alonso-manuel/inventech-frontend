import { HttpParams } from '@angular/common/http';

/** Crea los query params de una petición omitiendo los filtros vacíos (null, undefined o ''). */
export function parametros(filtros: Record<string, string | number | boolean | null | undefined>): HttpParams {
  let params = new HttpParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== null && valor !== undefined && valor !== '') {
      params = params.set(clave, String(valor));
    }
  }
  return params;
}
