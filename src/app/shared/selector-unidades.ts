import { Component, effect, inject, input, model, signal } from '@angular/core';
import { UnidadSerie } from '../models/operaciones';
import { InventarioApi } from '../services/inventario-api';

/**
 * Lista las unidades DISPONIBLES de un producto en un almacén para marcarlas con casillas.
 * La selección (ids de unidad) se enlaza con [(seleccion)].
 */
@Component({
  selector: 'app-selector-unidades',
  template: `
    @if (cargando()) {
      <div class="small text-body-secondary"><span class="spinner-border spinner-border-sm me-1"></span>Cargando unidades...</div>
    } @else if (!unidades().length) {
      <div class="small text-danger">No hay unidades disponibles de este producto en el almacén.</div>
    } @else {
      <div class="d-flex flex-wrap gap-1">
        @for (u of unidades(); track u.idUnidad) {
          <input type="checkbox" class="btn-check" [id]="'u' + prefijo() + u.idUnidad"
                 [checked]="seleccion().includes(u.idUnidad)" (change)="alternar(u.idUnidad)">
          <label class="btn btn-sm btn-outline-primary font-monospace" [for]="'u' + prefijo() + u.idUnidad">{{ u.numeroSerie }}</label>
        }
      </div>
      <div class="small text-body-secondary mt-1">{{ seleccion().length }} de {{ unidades().length }} seleccionadas</div>
    }
  `,
})
export class SelectorUnidades {
  readonly idProducto = input.required<number>();
  readonly idAlmacen = input.required<number | null>();
  readonly prefijo = input('');
  readonly seleccion = model<number[]>([]);

  private readonly api = inject(InventarioApi);
  protected readonly unidades = signal<UnidadSerie[]>([]);
  protected readonly cargando = signal(false);

  constructor() {
    // Se recargan las unidades cuando cambia el producto o el almacén
    effect(() => {
      const idProducto = this.idProducto();
      const idAlmacen = this.idAlmacen();
      this.unidades.set([]);
      this.seleccion.set([]);
      if (!idAlmacen) {
        return;
      }
      this.cargando.set(true);
      this.api.unidades({ idProducto, idAlmacen, estado: 'DISPONIBLE', size: 100 }).subscribe({
        next: (p) => {
          this.unidades.set(p.contenido);
          this.cargando.set(false);
        },
        error: () => this.cargando.set(false),
      });
    });
  }

  protected alternar(id: number): void {
    this.seleccion.update((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }
}
