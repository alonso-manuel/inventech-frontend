import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { ROLES_GESTION, ROLES_OPERACION } from '../../layout/menu';
import { Almacen } from '../../models/almacen';
import { DetalleSalida, Salida } from '../../models/operaciones';
import { Sesion } from '../../security/sesion';
import { AlmacenApi } from '../../services/almacen-api';
import { DevolucionApi } from '../../services/devolucion-api';
import { SalidaApi } from '../../services/salida-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/** Detalle de una salida. Desde aquí se registran devoluciones por línea y se anula la salida. */
@Component({
  selector: 'app-salida-detalle',
  imports: [RouterLink, DatePipe, FormsModule, Modal, IconoProducto, LucideDynamicIcon],
  templateUrl: './salida-detalle.html',
})
export class SalidaDetalle implements OnInit {
  readonly id = input.required({ transform: numberAttribute });
  private readonly salidaApi = inject(SalidaApi);
  private readonly devolucionApi = inject(DevolucionApi);
  private readonly notificador = inject(Notificador);
  private readonly sesion = inject(Sesion);
  protected readonly puedeDevolver = this.sesion.tieneRol(...ROLES_OPERACION);
  protected readonly puedeAnular = this.sesion.tieneRol(...ROLES_GESTION);

  protected readonly salida = signal<Salida | null>(null);
  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly error = signal<string | null>(null);

  // devolución
  protected readonly devolviendo = signal<DetalleSalida | null>(null);
  protected dev = { cantidad: 1, motivo: '', destino: 'REINGRESO' as 'REINGRESO' | 'BAJA', idAlmacen: 0 };
  // anulación
  protected readonly anulando = signal(false);
  protected motivoAnulacion = '';
  protected readonly errorModal = signal<string | null>(null);

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l.filter((a) => a.activo)));
  }

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.salidaApi.obtener(this.id()).subscribe({
      next: (s) => this.salida.set(s),
      error: (err) => this.error.set(mensajeError(err)),
    });
  }

  protected pendiente(d: DetalleSalida): number {
    return d.cantidad - d.cantidadDevuelta;
  }

  protected abrirDevolucion(d: DetalleSalida): void {
    this.dev = { cantidad: this.pendiente(d), motivo: '', destino: 'REINGRESO', idAlmacen: this.salida()?.idAlmacen ?? 0 };
    this.errorModal.set(null);
    this.devolviendo.set(d);
  }

  protected devolver(): void {
    const d = this.devolviendo();
    if (!d) {
      return;
    }
    if (!this.dev.motivo.trim() || !this.dev.idAlmacen || this.dev.cantidad < 1 || this.dev.cantidad > this.pendiente(d)) {
      this.errorModal.set(`Complete el motivo, el almacén y una cantidad entre 1 y ${this.pendiente(d)}.`);
      return;
    }
    this.devolucionApi
      .registrar({ idDetalleSalida: d.idDetalleSalida, ...this.dev, motivo: this.dev.motivo.trim() })
      .subscribe({
        next: () => {
          this.notificador.exito(this.dev.destino === 'REINGRESO' ? 'Devolución registrada: volvió al stock'
            : 'Devolución registrada como baja');
          this.devolviendo.set(null);
          this.cargar();
        },
        error: (err) => this.errorModal.set(mensajeError(err)),
      });
  }

  protected anular(): void {
    if (!this.motivoAnulacion.trim()) {
      this.errorModal.set('Indique el motivo de la anulación.');
      return;
    }
    this.salidaApi.anular(this.id(), this.motivoAnulacion.trim()).subscribe({
      next: (s) => {
        this.salida.set(s);
        this.anulando.set(false);
        this.notificador.exito('Salida anulada: el stock fue devuelto');
      },
      error: (err) => this.errorModal.set(mensajeError(err)),
    });
  }
}
