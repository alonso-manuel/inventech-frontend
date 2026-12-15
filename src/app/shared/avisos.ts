import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { Dialogo } from './dialogo';
import { Modal } from './modal';
import { Notificador } from './notificador';

/** Muestra las notificaciones (toasts) y el diálogo de confirmación. Se incluye una vez en el layout. */
@Component({
  selector: 'app-avisos',
  imports: [Modal, LucideDynamicIcon],
  template: `
    <div class="toast-container position-fixed bottom-0 end-0 p-3">
      @for (n of notificador.lista(); track n.id) {
        <div class="toast show aviso-{{ n.tipo }}" role="status" aria-live="polite">
          <div class="d-flex align-items-center px-3">
            <svg [lucideIcon]="n.tipo === 'success' ? 'CircleCheck' : 'CircleAlert'"></svg>
            <div class="toast-body flex-grow-1">{{ n.mensaje }}</div>
            <button type="button" class="btn btn-sm" aria-label="Cerrar"
                    (click)="notificador.quitar(n.id)"><svg lucideIcon="X"></svg></button>
          </div>
        </div>
      }
    </div>

    @if (dialogo.actual(); as c) {
      <app-modal [titulo]="c.titulo" (cerrar)="c.responder(false)">
        <p class="mb-4">{{ c.mensaje }}</p>
        <div class="d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-outline-secondary" (click)="c.responder(false)">Cancelar</button>
          <button type="button" class="btn btn-danger" (click)="c.responder(true)">{{ c.boton }}</button>
        </div>
      </app-modal>
    }
  `,
})
export class Avisos {
  protected readonly notificador = inject(Notificador);
  protected readonly dialogo = inject(Dialogo);
}
