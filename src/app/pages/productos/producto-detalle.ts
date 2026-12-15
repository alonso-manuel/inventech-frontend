import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Inventario } from '../../models/almacen';
import { Producto } from '../../models/catalogo';
import { Sesion } from '../../security/sesion';
import { InventarioApi } from '../../services/inventario-api';
import { ProductoApi } from '../../services/producto-api';
import { mensajeError } from '../../shared/mensaje-error';

/** Detalle de un producto: datos, ficha técnica y stock por almacén. */
@Component({
  selector: 'app-producto-detalle',
  imports: [RouterLink, DecimalPipe, DatePipe, IconoProducto, LucideDynamicIcon],
  templateUrl: './producto-detalle.html',
})
export class ProductoDetalle implements OnInit {
  readonly id = input.required({ transform: numberAttribute });

  private readonly productoApi = inject(ProductoApi);
  private readonly inventarioApi = inject(InventarioApi);
  protected readonly puedeEditar = inject(Sesion).tieneRol('ADMIN', 'GERENTE');

  protected readonly producto = signal<Producto | null>(null);
  protected readonly stock = signal<Inventario[]>([]);
  protected readonly error = signal<string | null>(null);
  protected readonly stockTotal = signal(0);

  ngOnInit(): void {
    this.productoApi.obtener(this.id()).subscribe({
      next: (p) => this.producto.set(p),
      error: (err) => this.error.set(mensajeError(err)),
    });
    this.inventarioApi.buscar({ idProducto: this.id(), size: 100 }).subscribe((p) => {
      this.stock.set(p.contenido);
      this.stockTotal.set(p.contenido.reduce((suma, i) => suma + i.stock, 0));
    });
  }
}
