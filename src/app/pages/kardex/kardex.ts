import { Exportar } from '../../shared/exportar';
import { finalize } from 'rxjs';
import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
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
  imports: [Exportar, FormsModule, DatePipe, DecimalPipe, BuscadorProducto, Paginador],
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

  protected readonly descargando = signal(false);
  private consulta = 0;

  protected filtros() {
    return { idProducto: this.producto()?.idProducto, idAlmacen: this.almacen,
      tipo: this.tipo, desde: this.desde, hasta: this.hasta };
  }

  protected buscar(numero: number): void {
    const consulta = ++this.consulta;
    this.pagina.set(null);
    this.api.kardex({ ...this.filtros(), page: numero, size: 50 }).subscribe({
      next: p => { if (consulta === this.consulta) this.pagina.set(p); },
      error: err => { if (consulta === this.consulta) this.notificador.error(mensajeError(err)); },
    });
  }

  protected descargarExcel(): void {
    this.descargando.set(true);
    this.api.excel(this.filtros()).pipe(finalize(() => this.descargando.set(false))).subscribe({
      next: archivo => {
        if (!archivo?.size) {
          this.notificador.error('No hay movimientos para exportar.');
          return;
        }
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(archivo);
        const fecha = new Date().toLocaleDateString('sv-SE').replaceAll('-', '');
        enlace.download = `Inventech_Kardex_${fecha}.xlsx`;
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(enlace.href), 30000);
      },
      error: () => this.notificador.error('No se pudo descargar el Excel del Kardex. Intenta nuevamente.'),
    });
  }
}
