import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Traslado } from '../../models/operaciones';
import { TrasladoApi } from '../../services/traslado-api';
import { mensajeError } from '../../shared/mensaje-error';

/** Detalle de un traslado. */
@Component({
  selector: 'app-traslado-detalle',
  imports: [RouterLink, DatePipe, IconoProducto, LucideDynamicIcon],
  template: `
    <div class="d-flex align-items-center gap-2 mb-3">
      <a routerLink="/traslados" class="btn btn-sm btn-outline-secondary" title="Volver"><svg lucideIcon="ArrowLeft"></svg></a>
      <h1 class="h3 mb-0">Traslado N° <span class="font-monospace">{{ id() }}</span></h1>
    </div>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    @if (traslado(); as t) {
      <div class="card mb-3">
        <div class="card-body">
          <div class="fs-5"><strong>{{ t.almacenOrigen }}</strong> <svg lucideIcon="ArrowRight" class="mx-2"></svg> <strong>{{ t.almacenDestino }}</strong></div>
          <div class="small text-body-secondary">Registrado por {{ t.usuario }} el {{ t.fecha | date: 'dd/MM/yyyy HH:mm' }}</div>
          @if (t.observacion) { <div class="small mt-1">{{ t.observacion }}</div> }
        </div>
      </div>
      <div class="card">
        <div class="table-responsive">
          <table class="table align-middle table-listado mb-0">
            <thead><tr><th>Producto</th><th>Número de serie</th><th class="text-end">Cantidad</th></tr></thead>
            <tbody>
              @for (d of t.detalles; track d.idDetalleTraslado) {
                <tr>
                  <td><div class="producto-celda"><app-icono-producto />
                    <div><span class="font-monospace text-body-secondary">{{ d.sku }}</span><br>{{ d.producto }}</div>
                  </div></td>
                  <td class="font-monospace">{{ d.numeroSerie ?? '—' }}</td>
                  <td class="text-end">{{ d.cantidad }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `,
})
export class TrasladoDetalle implements OnInit {
  readonly id = input.required({ transform: numberAttribute });
  private readonly api = inject(TrasladoApi);
  protected readonly traslado = signal<Traslado | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.api.obtener(this.id()).subscribe({
      next: (t) => this.traslado.set(t),
      error: (err) => this.error.set(mensajeError(err)),
    });
  }
}
