import { Component, inject, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Producto } from '../../models/catalogo';
import { LineaMovimientoRequest } from '../../models/operaciones';
import { BuscadorProducto } from '../../shared/buscador-producto';
import { Notificador } from '../../shared/notificador';
import { SelectorUnidades } from '../../shared/selector-unidades';

/** Línea de una salida o traslado en el formulario. */
export interface LineaMovimiento {
  producto: Producto;
  cantidad: number;
  idsUnidades: number[];
}

/** Convierte las líneas del formulario en el detalle que espera el backend. */
export function aDetalle(lineas: LineaMovimiento[]): LineaMovimientoRequest[] {
  return lineas.map((l) => ({
    idProducto: l.producto.idProducto,
    cantidad: l.producto.controlaSerie ? l.idsUnidades.length : l.cantidad,
    idsUnidades: l.producto.controlaSerie ? l.idsUnidades : [],
  }));
}

/** Devuelve el primer error de las líneas, o null si están completas. */
export function validarLineas(lineas: LineaMovimiento[]): string | null {
  if (!lineas.length) {
    return 'Agregue al menos un producto.';
  }
  for (const l of lineas) {
    if (l.producto.controlaSerie && !l.idsUnidades.length) {
      return `Seleccione las unidades (números de serie) de ${l.producto.sku}.`;
    }
    if (!l.producto.controlaSerie && !(l.cantidad >= 1)) {
      return `Ingrese la cantidad de ${l.producto.sku}.`;
    }
  }
  return null;
}

/**
 * Tabla de productos de una salida o traslado: busca productos y, si controlan serie,
 * permite marcar las unidades disponibles del almacén de origen.
 */
@Component({
  selector: 'app-lineas-movimiento',
  imports: [FormsModule, BuscadorProducto, SelectorUnidades, IconoProducto, LucideDynamicIcon],
  template: `
    <app-buscador-producto (seleccionado)="agregar($event)" />
    @if (!idAlmacen()) {
      <div class="small text-warning-emphasis mt-2">
        <svg lucideIcon="Info" class="me-1"></svg>Elija primero el almacén de origen.
      </div>
    }
    <div class="table-responsive mt-3">
      <table class="table align-top table-listado mb-0">
        <thead><tr><th style="width: 30%">Producto</th><th>Cantidad / unidades</th><th></th></tr></thead>
        <tbody>
          @for (l of lineas(); track l.producto.idProducto; let i = $index) {
            <tr>
              <td>
                <div class="producto-celda">
                  <app-icono-producto [categoria]="l.producto.categoria" [subcategoria]="l.producto.subcategoria" />
                  <div>
                    <span class="font-monospace text-body-secondary">{{ l.producto.sku }}</span><br>
                    {{ l.producto.nombre }}
                  </div>
                </div>
              </td>
              <td>
                @if (l.producto.controlaSerie) {
                  <app-selector-unidades [idProducto]="l.producto.idProducto" [idAlmacen]="idAlmacen()"
                                         [prefijo]="'l' + i" [(seleccion)]="l.idsUnidades" />
                } @else {
                  <input type="number" min="1" class="form-control form-control-sm" style="max-width: 120px"
                         [(ngModel)]="l.cantidad" [attr.aria-label]="'Cantidad ' + l.producto.sku">
                }
              </td>
              <td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger" title="Quitar" (click)="quitar(i)">
                <svg lucideIcon="X"></svg></button></td>
            </tr>
          } @empty {
            <tr><td colspan="3" class="text-center text-body-secondary py-3">Busque y agregue productos.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class LineasMovimiento {
  readonly idAlmacen = input<number | null>(null);
  readonly lineas = model<LineaMovimiento[]>([]);
  private readonly notificador = inject(Notificador);

  protected agregar(producto: Producto): void {
    if (this.lineas().some((l) => l.producto.idProducto === producto.idProducto)) {
      this.notificador.error(`${producto.sku} ya está en la lista.`);
      return;
    }
    this.lineas.update((l) => [...l, { producto, cantidad: 1, idsUnidades: [] }]);
  }

  protected quitar(indice: number): void {
    this.lineas.update((l) => l.filter((_, i) => i !== indice));
  }
}
