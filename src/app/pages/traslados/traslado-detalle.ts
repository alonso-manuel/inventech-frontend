import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Traslado } from '../../models/operaciones';
import { TrasladoApi } from '../../services/traslado-api';
import { mensajeError } from '../../shared/mensaje-error';

/** Detalle de un traslado. */
@Component({
  selector: 'app-traslado-detalle',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="d-flex align-items-center gap-2 mb-3">
      <a routerLink="/traslados" class="btn btn-sm btn-outline-secondary" title="Volver"><i class="bi bi-arrow-left"></i></a>
      <h1 class="h3 mb-0">Traslado N° {{ id() }}</h1>
    </div>
    @if (error()) { <div class="alert alert-danger">{{ error() }}</div> }
    @if (traslado(); as t) {
      <div class="card shadow-sm border-0 mb-3">
        <div class="card-body">
          <div class="fs-5"><strong>{{ t.almacenOrigen }}</strong> <i class="bi bi-arrow-right mx-2"></i> <strong>{{ t.almacenDestino }}</strong></div>
          <div class="small text-body-secondary">Registrado por {{ t.usuario }} el {{ t.fecha | date: 'dd/MM/yyyy HH:mm' }}</div>
          @if (t.observacion) { <div class="small mt-1">{{ t.observacion }}</div> }
        </div>
      </div>
      <div class="card shadow-sm border-0">
        <table class="table align-middle table-listado mb-0">
          <thead><tr><th>Producto</th><th>Número de serie</th><th class="text-end">Cantidad</th></tr></thead>
          <tbody>
            @for (d of t.detalles; track d.idDetalleTraslado) {
              <tr>
                <td><span class="font-monospace small text-body-secondary">{{ d.sku }}</span><br>{{ d.producto }}</td>
                <td class="font-monospace">{{ d.numeroSerie ?? '—' }}</td>
                <td class="text-end">{{ d.cantidad }}</td>
              </tr>
            }
          </tbody>
        </table>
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
