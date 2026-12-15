import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Almacen, Proveedor, TipoComprobante } from '../../models/almacen';
import { Producto } from '../../models/catalogo';
import { AlmacenApi } from '../../services/almacen-api';
import { CompraApi } from '../../services/compra-api';
import { ProveedorApi } from '../../services/proveedor-api';
import { BuscadorProducto } from '../../shared/buscador-producto';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';

/** Línea de la compra en el formulario. Las series se escriben una por línea. */
interface LineaCompra {
  producto: Producto;
  cantidad: number;
  costoUnitario: number;
  seriesTexto: string;
}

/** Registro de compra: cabecera + productos con su costo y, si controlan serie, sus números de serie. */
@Component({
  selector: 'app-compra-form',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    DecimalPipe,
    BuscadorProducto,
    IconoProducto,
    LucideDynamicIcon,
  ],
  templateUrl: './compra-form.html',
})
export class CompraForm {
  private readonly fb = inject(FormBuilder);
  private readonly compraApi = inject(CompraApi);
  private readonly notificador = inject(Notificador);
  private readonly router = inject(Router);

  protected readonly proveedores = signal<Proveedor[]>([]);
  protected readonly tipos = signal<TipoComprobante[]>([]);
  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly lineas = signal<LineaCompra[]>([]);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    idProveedor: [0, [Validators.min(1)]],
    idTipoComprobante: [0, [Validators.min(1)]],
    numeroComprobante: ['', [Validators.required, Validators.maxLength(30)]],
    fechaCompra: [new Date().toLocaleDateString('en-CA'), [Validators.required]],
    moneda: ['PEN' as 'PEN' | 'USD'],
    tipoCambio: [null as number | null],
    idAlmacen: [0, [Validators.min(1)]],
    observacion: ['', [Validators.maxLength(300)]],
  });

  constructor() {
    const proveedorApi = inject(ProveedorApi);
    proveedorApi.listar().subscribe((l) => this.proveedores.set(l.filter((p) => p.activo)));
    proveedorApi.tiposComprobante().subscribe((l) => this.tipos.set(l));
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l.filter((a) => a.activo)));
  }

  protected agregar(producto: Producto): void {
    if (this.lineas().some((l) => l.producto.idProducto === producto.idProducto)) {
      this.notificador.error(`${producto.sku} ya está en la compra: cambie la cantidad de esa línea.`);
      return;
    }
    this.lineas.update((l) => [...l, { producto, cantidad: 1, costoUnitario: 0, seriesTexto: '' }]);
  }

  protected quitar(indice: number): void {
    this.lineas.update((l) => l.filter((_, i) => i !== indice));
  }

  /** Series escritas en la línea (una por renglón, sin vacíos). */
  protected series(linea: LineaCompra): string[] {
    return linea.seriesTexto.split(/\r?\n/).map((s) => s.trim()).filter((s) => s !== '');
  }

  protected total(): number {
    return this.lineas().reduce((suma, l) => suma + (l.cantidad || 0) * (l.costoUnitario || 0), 0);
  }

  protected guardar(): void {
    this.error.set(null);
    const v = this.form.getRawValue();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Complete los datos de la compra.');
      return;
    }
    if (v.moneda === 'USD' && !(v.tipoCambio && v.tipoCambio > 0)) {
      this.error.set('Ingrese el tipo de cambio para una compra en dólares.');
      return;
    }
    if (!this.lineas().length) {
      this.error.set('Agregue al menos un producto.');
      return;
    }
    for (const l of this.lineas()) {
      if (!(l.cantidad >= 1) || l.costoUnitario < 0) {
        this.error.set(`Revise la cantidad y el costo de ${l.producto.sku}.`);
        return;
      }
      if (l.producto.controlaSerie && this.series(l).length !== l.cantidad) {
        this.error.set(`${l.producto.sku} requiere ${l.cantidad} números de serie y tiene ${this.series(l).length}.`);
        return;
      }
    }
    this.guardando.set(true);
    this.compraApi
      .registrar({
        ...v,
        tipoCambio: v.moneda === 'USD' ? v.tipoCambio : null,
        observacion: v.observacion || null,
        detalles: this.lineas().map((l) => ({
          idProducto: l.producto.idProducto,
          cantidad: l.cantidad,
          costoUnitario: l.costoUnitario,
          series: l.producto.controlaSerie ? this.series(l) : [],
        })),
      })
      .subscribe({
        next: (c) => {
          this.notificador.exito(`Compra N° ${c.idCompra} registrada`);
          this.router.navigate(['/compras', c.idCompra]);
        },
        error: (err) => {
          this.error.set(mensajeError(err));
          this.guardando.set(false);
        },
      });
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }
}
