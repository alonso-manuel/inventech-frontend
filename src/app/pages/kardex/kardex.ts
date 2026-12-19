import { Component, computed, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  imports: [FormsModule, DatePipe, DecimalPipe, RouterLink, BuscadorProducto, Paginador],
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
  protected readonly textoSerieDoc = signal('');
  protected almacen: number | null = null;
  protected tipo = '';
  protected desde = '';
  protected hasta = '';

  protected readonly movimientosFiltrados = computed(() => {
    const lista = this.pagina()?.contenido ?? [];
    const q = this.textoSerieDoc().trim().toLowerCase();
    if (!q) return lista;
    return lista.filter(
      (m) =>
        (m.numeroSerie ?? '').toLowerCase().includes(q) ||
        (m.documento ?? '').toLowerCase().includes(q),
    );
  });

  protected readonly resumen = computed(() => {
    const lista = this.movimientosFiltrados();
    let entradas = 0;
    let salidas = 0;
    for (const m of lista) {
      if (this.tipos[m.tipo].entrada) entradas += m.cantidad;
      else salidas += m.cantidad;
    }
    const ultimoSaldo = lista.length ? lista[lista.length - 1].stockResultante : null;
    return { total: lista.length, entradas, salidas, ultimoSaldo };
  });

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

  protected limpiarFiltros(): void {
    this.producto.set(null);
    this.almacen = null;
    this.tipo = '';
    this.desde = '';
    this.hasta = '';
    this.textoSerieDoc.set('');
    this.buscar(0);
  }

protected rutaDocumento(documento?: string | null): (string | number)[] | null {
    if (!documento) return null;
    const match = /^(Compra|Salida|Traslado|Devoluci[oó]n)\s*#(\d+)/i.exec(documento.trim());
    if (!match) return null;
    const prefijo = match[1].toLowerCase();
    if (prefijo.startsWith('devol')) return ['/devoluciones'];
    const ruta = prefijo === 'compra' ? '/compras' : prefijo === 'salida' ? '/salidas' : '/traslados';
    return [ruta, Number(match[2])];
  }

  protected buscar(numero: number): void {
    this.api
      .kardex({
        idProducto: this.producto()?.idProducto,
        idAlmacen: this.almacen,
        tipo: this.tipo,
        desde: this.desde,
        hasta: this.hasta,
        page: numero,
        size: 50,
      })
      .subscribe({
        next: (p) => this.pagina.set(p),
        error: (err) => this.notificador.error(mensajeError(err)),
      });
  }

  protected exportarCsv(): void {
    const movimientos = this.movimientosFiltrados();
    if (!movimientos.length) return;

    const cabeceras = [
      'Fecha', 'SKU', 'Producto', 'N° Serie', 'Almacén', 'Tipo',
      'Entrada', 'Salida', 'Stock Anterior', 'Saldo', 'Costo S/',
      'Documento', 'Motivo', 'Usuario',
    ];
    const escapar = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const filas = movimientos.map((m) => {
      const esEntrada = this.tipos[m.tipo].entrada;
      return [
        m.fecha, m.sku, m.producto, m.numeroSerie ?? '', m.almacen,
        this.tipos[m.tipo].texto, esEntrada ? m.cantidad : '', esEntrada ? '' : m.cantidad,
        m.stockAnterior, m.stockResultante, m.costoUnitario ?? '',
        m.documento ?? '', m.motivo ?? '', m.usuario,
      ].map(escapar).join(',');
    });

    const csv = '\uFEFF' + [cabeceras.map(escapar).join(','), ...filas].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `kardex-${new Date().toISOString().slice(0, 10)}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }
}