import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from './icono-producto';
import { Subject, debounceTime, distinctUntilChanged, of, switchMap } from 'rxjs';
import { Producto, ProductoResumen } from '../models/catalogo';
import { ProductoApi } from '../services/producto-api';

/**
 * Campo de búsqueda de productos con sugerencias (consulta al backend 300 ms después de escribir).
 * Al elegir uno, pide el detalle (para saber si controla serie) y lo emite.
 */
@Component({
  selector: 'app-buscador-producto',
  imports: [IconoProducto, LucideDynamicIcon],
  template: `
    <div class="position-relative">
      <div class="input-group">
        <span class="input-group-text"><svg lucideIcon="Search"></svg></span>
        <input type="search" class="form-control" [placeholder]="placeholder()" [value]="texto()"
               (input)="escribir($any($event.target).value)" (keydown.escape)="resultados.set([])"
               aria-label="Buscar producto" autocomplete="off">
      </div>
      @if (resultados().length) {
        <div class="list-group position-absolute w-100 shadow mt-1 z-3 overflow-auto" style="max-height: 300px">
          @for (p of resultados(); track p.idProducto) {
            <button type="button" class="list-group-item list-group-item-action d-flex align-items-center gap-2 flex-wrap" (click)="elegir(p)">
              <app-icono-producto [categoria]="p.categoria" [subcategoria]="p.subcategoria" />
              <span class="font-monospace small text-body-secondary me-2">{{ p.sku }}</span>{{ p.nombre }}
              <span class="small text-body-secondary"> · {{ p.marca }}</span>
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class BuscadorProducto {
  readonly placeholder = input('Buscar producto por nombre, SKU o modelo...');
  readonly seleccionado = output<Producto>();

  private readonly api = inject(ProductoApi);
  protected readonly texto = signal('');
  protected readonly resultados = signal<ProductoResumen[]>([]);
  private readonly busqueda = new Subject<string>();

  constructor() {
    this.busqueda
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((t) =>
          t.length < 2 ? of(null) : this.api.buscar({ texto: t, activo: true, page: 0, size: 10 }),
        ),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((p) => this.resultados.set(p?.contenido ?? []));
  }

  protected escribir(valor: string): void {
    this.texto.set(valor);
    this.busqueda.next(valor.trim());
  }

  protected elegir(p: ProductoResumen): void {
    this.resultados.set([]);
    this.texto.set('');
    this.busqueda.next('');
    this.api.obtener(p.idProducto).subscribe((detalle) => this.seleccionado.emit(detalle));
  }
}
