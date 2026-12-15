import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Almacen } from '../../models/almacen';
import { UnidadSerie } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { AlmacenApi } from '../../services/almacen-api';
import { InventarioApi } from '../../services/inventario-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Consulta de equipos por número de serie: dónde está y en qué estado. */
@Component({
  selector: 'app-unidades',
  imports: [FormsModule, RouterLink, DatePipe, Paginador, IconoProducto, LucideDynamicIcon],
  template: `
    <h1 class="h3 mb-3"><span class="icono-caja turquesa"><svg lucideIcon="ScanBarcode"></svg></span> Unidades por número de serie</h1>
    <div class="card">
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
          <div class="col-md-2"><button type="submit" class="btn btn-outline-primary w-100"><svg lucideIcon="Search"></svg>Buscar</button></div>
        </form>
        @if (pagina(); as p) {
          <div class="table-responsive">
            <table class="table table-hover align-middle table-listado mb-0">
              <thead><tr><th>Serie</th><th>Producto</th><th>Almacén</th><th>Estado</th><th>Ingreso</th><th>Compra</th></tr></thead>
              <tbody>
                @for (u of p.contenido; track u.idUnidad) {
                  <tr>
                    <td class="font-monospace">{{ u.numeroSerie }}</td>
                    <td>
                      <div class="producto-celda">
                        <app-icono-producto />
                        <div>
                          <span class="font-monospace text-body-secondary">{{ u.sku }}</span><br>
                          <a [routerLink]="['/productos', u.idProducto]">{{ u.producto }}</a>
                        </div>
                      </div>
                    </td>
                    <td>{{ u.almacen }}</td>
                    <td>
                      <span class="badge {{ u.estado === 'DEFECTUOSO' ? 'text-bg-danger' : color(u.estado) }}">
                        {{ u.estado }}
                      </span>
                    </td>
                    <td class="small text-nowrap">{{ u.fechaIngreso | date: 'dd/MM/yyyy' }}</td>
                    <td class="font-monospace">@if (u.idCompra) { <a [routerLink]="['/compras', u.idCompra]">#{{ u.idCompra }}</a> } @else { Ajuste }</td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="text-center text-body-secondary py-4">No se encontraron unidades.</td></tr>
                }
              </tbody>
            </table>
          </div>
          <app-paginador [pagina]="p" (cambiar)="buscar($event)" />
        }
      </div>
    </div>
  `,
})
export class Unidades {
  private readonly api = inject(InventarioApi);
  private readonly notificador = inject(Notificador);
  protected readonly estados = ['DISPONIBLE', 'VENDIDO', 'EN_GARANTIA', 'DEFECTUOSO', 'BAJA'];
  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly pagina = signal<Pagina<UnidadSerie> | null>(null);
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

  protected color(estado: string): string {
    return estado === 'DISPONIBLE' ? 'text-bg-success' : estado === 'VENDIDO' ? 'text-bg-primary'
      : estado === 'BAJA' ? 'text-bg-secondary' : 'text-bg-warning';
  }
}
