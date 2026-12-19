import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Almacen } from '../../models/almacen';
import { Movimiento, TIPOS_MOVIMIENTO, UnidadSerie } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { AlmacenApi } from '../../services/almacen-api';
import { InventarioApi } from '../../services/inventario-api';
import { KardexApi } from '../../services/kardex-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Consulta de equipos por número de serie: dónde está, en qué estado y su historia completa. */
@Component({
  selector: 'app-unidades',
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe, Paginador],
  template: `
    <h1 class="h3 mb-3">Unidades por número de serie</h1>

    <div class="card shadow-sm border-0 mb-3">
      <div class="card-body">
        <form class="row g-2 align-items-end mb-3" (ngSubmit)="buscar(0)">
          <div class="col-md-4">
            <input type="search" class="form-control font-monospace" placeholder="Número de serie..." aria-label="Serie"
                   [(ngModel)]="serie" name="serie">
          </div>
          <div class="col-md-3">
            <select class="form-select" aria-label="Almacén" [(ngModel)]="idAlmacen" name="idAlmacen">
              <option [ngValue]="null">Todos los almacenes</option>
              @for (a of almacenes(); track a.idAlmacen) { <option [ngValue]="a.idAlmacen">{{ a.nombre }}</option> }
            </select>
          </div>
          <div class="col-md-3">
            <select class="form-select" aria-label="Estado" [(ngModel)]="estado" name="estado">
              <option value="">Todos los estados</option>
              @for (e of estados; track e) { <option [value]="e">{{ e }}</option> }
            </select>
          </div>
          <div class="col-md-2 d-flex gap-1">
            <button type="submit" class="btn btn-outline-primary w-100"><i class="bi bi-search me-1"></i>Buscar</button>
            <button type="button" class="btn btn-outline-secondary" title="Limpiar" (click)="limpiar()">
              <i class="bi bi-eraser"></i>
            </button>
          </div>
        </form>

        @if (pagina(); as p) {
          <div class="table-responsive">
            <table class="table table-hover align-middle table-listado mb-0">
              <thead>
                <tr><th>Serie</th><th>Producto</th><th>Almacén</th><th>Estado</th><th>Ingreso</th><th>Compra</th><th class="text-end">Trazabilidad</th></tr>
              </thead>
              <tbody>
                @for (u of p.contenido; track u.idUnidad) {
                  <tr [class.table-active]="unidadSeleccionada()?.idUnidad === u.idUnidad">
                    <td class="font-monospace fw-semibold">{{ u.numeroSerie }}</td>
                    <td><span class="font-monospace small text-body-secondary">{{ u.sku }}</span><br>
                      <a [routerLink]="['/productos', u.idProducto]">{{ u.producto }}</a></td>
                    <td>{{ u.almacen }}</td>
                    <td><span class="badge {{ color(u.estado) }}">{{ u.estado }}</span></td>
                    <td class="small text-nowrap">{{ u.fechaIngreso | date: 'dd/MM/yyyy' }}</td>
                    <td>@if (u.idCompra) { <a [routerLink]="['/compras', u.idCompra]">#{{ u.idCompra }}</a> } @else { Ajuste }</td>
                    <td class="text-end text-nowrap">
                      <button type="button" class="btn btn-sm btn-outline-primary me-1" (click)="verHistoria(u)">
                        <i class="bi bi-signpost-split me-1"></i>Historia
                      </button>
                      <a routerLink="/kardex" [queryParams]="{ idProducto: u.idProducto, idAlmacen: u.idAlmacen }"
                         class="btn btn-sm btn-outline-secondary" title="Ver kardex de este almacén">
                        <i class="bi bi-journal-text"></i>
                      </a>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="7" class="text-center text-body-secondary py-4">No se encontraron unidades.</td></tr>
                }
              </tbody>
            </table>
          </div>
          <app-paginador [pagina]="p" (cambiar)="buscar($event)" />
        }
      </div>
    </div>

    @if (unidadSeleccionada(); as u) {
      <div class="card shadow-sm border-primary-subtle">
        <div class="card-header bg-primary-subtle d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <span class="small text-uppercase text-body-secondary fw-semibold d-block">Trazabilidad por número de serie</span>
            <span class="font-monospace fw-bold me-2">{{ u.numeroSerie }}</span>
            <span class="small text-body-secondary">{{ u.producto }}</span>
          </div>
          @if (avisoFallback()) {
              <div class="alert alert-light border small py-2 mb-3">
                <i class="bi bi-info-circle me-1"></i>
                El kardex no registró la serie en estos movimientos; se muestra el historial del producto.
              </div>
            }
          <div class="d-flex align-items-center gap-2">
            <span class="badge {{ color(u.estado) }}">{{ u.estado }}</span>
            <button type="button" class="btn-close" aria-label="Cerrar historia" (click)="cerrarHistoria()"></button>
          </div>
        </div>
        <div class="card-body">
          @if (cargandoHistoria()) {
            <div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary" role="status"></div> Cargando historia...</div>
          } @else if (historia().length) {
            <div class="d-flex flex-wrap align-items-stretch gap-2">
              @for (m of historia(); track m.idMovimiento; let last = $last) {
                <div class="card border shadow-sm" style="min-width: 210px; max-width: 260px;">
                  <div class="card-body p-3">
                    <div class="mb-2">
                      @if (rutaDocumento(m.documento); as ruta) {
                        <a [routerLink]="ruta" class="badge text-decoration-none {{ tipos[m.tipo].entrada ? 'text-bg-success' : 'text-bg-primary' }}">
                          {{ m.documento }}
                        </a>
                      } @else {
                        <span class="badge {{ tipos[m.tipo].entrada ? 'text-bg-success' : 'text-bg-primary' }}">
                          {{ m.documento || tipos[m.tipo].texto }}
                        </span>
                      }
                    </div>
                    <div class="fw-semibold mb-1">{{ etiquetaEtapa(m.tipo) }}</div>
                    <div class="small text-body-secondary">{{ m.almacen }}</div>
                    <div class="small text-body-secondary">{{ m.fecha | date: 'dd/MM/yyyy HH:mm' }}</div>
                    @if (m.costoUnitario !== null) {
                      <div class="small mt-1">Costo: <strong>S/ {{ m.costoUnitario | number: '1.2-2' }}</strong></div>
                    }
                    @if (m.motivo) {
                      <div class="small text-body-secondary mt-1">{{ m.motivo }}</div>
                    }
                  </div>
                </div>
                @if (!last) {
                  <div class="d-flex align-items-center text-primary fs-4 px-1">
                    <i class="bi bi-arrow-right"></i>
                  </div>
                }
              }
            </div>
          } @else {
            <p class="text-body-secondary mb-0">
              No se encontraron movimientos en el kardex con la serie <span class="font-monospace">{{ u.numeroSerie }}</span>.
              @if (u.idCompra) {
                Ingreso registrado en <a [routerLink]="['/compras', u.idCompra]">Compra #{{ u.idCompra }}</a> ({{ u.almacen }}).
              }
            </p>
          }
        </div>
      </div>
    }
  `,
})
export class Unidades {
  private readonly api = inject(InventarioApi);
  private readonly kardexApi = inject(KardexApi);
  private readonly notificador = inject(Notificador);
  protected readonly estados = ['DISPONIBLE', 'VENDIDO', 'EN_GARANTIA', 'DEFECTUOSO', 'BAJA'];
  protected readonly tipos = TIPOS_MOVIMIENTO;
  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly pagina = signal<Pagina<UnidadSerie> | null>(null);
  protected readonly unidadSeleccionada = signal<UnidadSerie | null>(null);
  protected readonly historia = signal<Movimiento[]>([]);
  protected readonly cargandoHistoria = signal(false);

  protected serie = '';
  protected idAlmacen: number | null = null;
  protected estado = '';

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l));
    this.buscar(0);
  }

  protected buscar(numero: number): void {
    this.api
      .unidades({ serie: this.serie.trim(), idAlmacen: this.idAlmacen, estado: this.estado, page: numero, size: 20 })
      .subscribe({
        next: (p) => this.pagina.set(p),
        error: (err) => this.notificador.error(mensajeError(err)),
      });
  }

  protected limpiar(): void {
    this.serie = '';
    this.idAlmacen = null;
    this.estado = '';
    this.buscar(0);
  }
  protected readonly avisoFallback = signal(false);

  protected verHistoria(u: UnidadSerie): void {
    this.unidadSeleccionada.set(u);
    this.historia.set([]);
    this.avisoFallback.set(false);
    this.cargandoHistoria.set(true);

    this.kardexApi.kardex({ idProducto: u.idProducto, page: 0, size: 100 }).subscribe({
      next: (p) => {
        const serieLower = u.numeroSerie.trim().toLowerCase();
        const movimientosSerie = p.contenido.filter(
          (m) => (m.numeroSerie ?? '').trim().toLowerCase() === serieLower,
        );
        if (movimientosSerie.length) {
          this.historia.set(movimientosSerie);
        } else {
          this.avisoFallback.set(p.contenido.length > 0);
          this.historia.set(p.contenido);
        }
        this.cargandoHistoria.set(false);
      },
      error: (err) => {
        this.cargandoHistoria.set(false);
        this.notificador.error(mensajeError(err));
      },
    });
  }

  protected cerrarHistoria(): void {
    this.unidadSeleccionada.set(null);
    this.historia.set([]);
  }

  protected etiquetaEtapa(tipo: Movimiento['tipo']): string {
    const t = tipo.toUpperCase();
    if (t.includes('COMPRA')) return 'Ingresa';
    if (t.includes('TRASLADO')) return 'Se mueve';
    if (t.includes('SALIDA')) return 'Se vende / Sale';
    if (t.includes('DEVOLUCION')) return 'Vuelve o se da de baja';
    if (t.includes('AJUSTE')) return 'Ajuste';
    return this.tipos[tipo]?.texto ?? tipo;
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

  protected color(estado: string): string {
    return estado === 'DISPONIBLE' ? 'text-bg-success' : estado === 'VENDIDO' ? 'text-bg-primary'
      : estado === 'BAJA' ? 'text-bg-secondary' : 'text-bg-warning';
  }
}