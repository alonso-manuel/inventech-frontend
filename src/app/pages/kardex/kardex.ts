import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Almacen } from '../../models/almacen';
import { Producto } from '../../models/catalogo';
import { Movimiento, TIPOS_MOVIMIENTO } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { AlmacenApi } from '../../services/almacen-api';
import { KardexApi } from '../../services/kardex-api';
import { ProductoApi } from '../../services/producto-api';
import { BuscadorProducto } from '../../shared/buscador-producto';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

const opcional = (v: unknown) => (v == null || v === '' ? null : numberAttribute(v));

/** Kardex: historial de movimientos con stock anterior y resultante. Acepta ?idProducto=&idAlmacen= en la URL. */
@Component({
  selector: 'app-kardex',
  imports: [
    FormsModule,
    DatePipe,
    DecimalPipe,
    BuscadorProducto,
    Paginador,
    IconoProducto,
    LucideDynamicIcon,
  ],
  templateUrl: './kardex.html',
})
export class Kardex implements OnInit {
  readonly idProducto = input(null, { transform: opcional });
  readonly idAlmacen = input(null, { transform: opcional });

  private readonly api = inject(KardexApi);
  private readonly productoApi = inject(ProductoApi);
  private readonly notificador = inject(Notificador);
  protected readonly tipos = TIPOS_MOVIMIENTO;
  protected readonly listaTipos = Object.entries(TIPOS_MOVIMIENTO).map(([clave, t]) => ({ clave, texto: t.texto }));

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly producto = signal<Producto | null>(null);
  protected readonly pagina = signal<Pagina<Movimiento> | null>(null);
  protected almacen: number | null = null;
  protected tipo = '';
  protected desde = '';
  protected hasta = '';

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l));
  }

  ngOnInit(): void {
    this.almacen = this.idAlmacen();
    const id = this.idProducto();
    if (id) {
      this.productoApi.obtener(id).subscribe((p) => {
        this.producto.set(p);
        this.buscar(0);
      });
    } else {
      this.buscar(0);
    }
  }

  protected elegirProducto(p: Producto | null): void {
    this.producto.set(p);
    this.buscar(0);
  }

  protected buscar(numero: number): void {
    this.api
      .kardex({ idProducto: this.producto()?.idProducto, idAlmacen: this.almacen, tipo: this.tipo, desde: this.desde,
                hasta: this.hasta, page: numero, size: 50 })
      .subscribe({
        next: (p) => this.pagina.set(p),
        error: (err) => this.notificador.error(mensajeError(err)),
      });
  }
}
