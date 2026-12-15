import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { ROLES_GESTION } from '../../layout/menu';
import { Compra } from '../../models/operaciones';
import { Sesion } from '../../security/sesion';
import { CompraApi } from '../../services/compra-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/** Detalle de una compra con sus números de serie. ADMIN y GERENTE pueden anularla. */
@Component({
  selector: 'app-compra-detalle',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    FormsModule,
    Modal,
    IconoProducto,
    LucideDynamicIcon,
  ],
  templateUrl: './compra-detalle.html',
})
export class CompraDetalle implements OnInit {
  readonly id = input.required({ transform: numberAttribute });
  private readonly api = inject(CompraApi);
  private readonly notificador = inject(Notificador);
  protected readonly puedeAnular = inject(Sesion).tieneRol(...ROLES_GESTION);

  protected readonly compra = signal<Compra | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly anulando = signal(false);
  protected motivo = '';
  protected readonly errorAnular = signal<string | null>(null);

  ngOnInit(): void {
    this.api.obtener(this.id()).subscribe({
      next: (c) => this.compra.set(c),
      error: (err) => this.error.set(mensajeError(err)),
    });
  }

  protected anular(): void {
    if (!this.motivo.trim()) {
      this.errorAnular.set('Indique el motivo de la anulación.');
      return;
    }
    this.api.anular(this.id(), this.motivo.trim()).subscribe({
      next: (c) => {
        this.compra.set(c);
        this.anulando.set(false);
        this.notificador.exito('Compra anulada: el stock fue retirado');
      },
      error: (err) => this.errorAnular.set(mensajeError(err)),
    });
  }
}
