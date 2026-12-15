import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Devolucion } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { DevolucionApi } from '../../services/devolucion-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Historial de devoluciones. Se registran desde el detalle de cada salida. */
@Component({
  selector: 'app-devoluciones',
  imports: [FormsModule, RouterLink, DatePipe, Paginador, IconoProducto, LucideDynamicIcon],
  template: `
    <h1 class="h3 mb-1"><span class="icono-caja violeta"><svg lucideIcon="Undo2"></svg></span> Devoluciones</h1>
    <p class="text-body-secondary small mb-3">
      Para registrar una devolución, abra la <a routerLink="/salidas">salida</a> correspondiente y use "Devolver" en la línea.
    </p>
    <div class="card">
      <div class="card-body">
        <form class="row g-2 align-items-end mb-3" (ngSubmit)="buscar(0)">
          <div class="col-md-4">
            <label class="form-label small mb-1" for="dDesde">Desde</label>
            <input id="dDesde" type="date" class="form-control" [(ngModel)]="desde" name="desde">
          </div>
          <div class="col-md-4">
            <label class="form-label small mb-1" for="dHasta">Hasta</label>
            <input id="dHasta" type="date" class="form-control" [(ngModel)]="hasta" name="hasta">
          </div>
          <div class="col-md-4"><button type="submit" class="btn btn-outline-primary w-100"><svg lucideIcon="Search"></svg>Buscar</button></div>
        </form>
        @if (pagina(); as p) {
          <div class="table-responsive">
            <table class="table table-hover align-middle table-listado mb-0">
              <thead><tr><th>N°</th><th>Fecha</th><th>Salida</th><th>Producto</th><th>Serie</th><th class="text-end">Cant.</th>
                <th>Destino</th><th>Almacén</th><th>Motivo</th></tr></thead>
              <tbody>
                @for (d of p.contenido; track d.idDevolucion) {
                  <tr>
                    <td class="font-monospace">{{ d.idDevolucion }}</td>
                    <td class="text-nowrap">{{ d.fecha | date: 'dd/MM/yyyy HH:mm' }}</td>
                    <td class="font-monospace"><a [routerLink]="['/salidas', d.idSalida]">#{{ d.idSalida }}</a></td>
                    <td>
                      <div class="producto-celda">
                        <app-icono-producto />
                        <div>
                          <span class="font-monospace text-body-secondary">{{ d.sku }}</span><br>
                          {{ d.producto }}
                        </div>
                      </div>
                    </td>
                    <td class="font-monospace small">{{ d.numeroSerie ?? '—' }}</td>
                    <td class="text-end">{{ d.cantidad }}</td>
                    <td><span class="badge" [class.text-bg-success]="d.destino === 'REINGRESO'"
                              [class.text-bg-secondary]="d.destino === 'BAJA'">{{ d.destino }}</span></td>
                    <td>{{ d.almacen }}</td>
                    <td class="small">{{ d.motivo }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="9" class="text-center text-body-secondary py-4">No hay devoluciones.</td></tr>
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
export class Devoluciones {
  private readonly api = inject(DevolucionApi);
  private readonly notificador = inject(Notificador);
  protected readonly pagina = signal<Pagina<Devolucion> | null>(null);
  protected desde = '';
  protected hasta = '';

  constructor() {
    this.buscar(0);
  }

  protected buscar(numero: number): void {
    this.api.buscar({ desde: this.desde, hasta: this.hasta, page: numero, size: 15 }).subscribe({
      next: (p) => this.pagina.set(p),
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }
}
