import { Component, HostListener, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

/**
 * Ventana modal de Bootstrap controlada por Angular (sin el JavaScript de Bootstrap):
 * se muestra mientras el componente padre la incluya con @if.
 */
@Component({
  selector: 'app-modal',
  imports: [LucideDynamicIcon],
  template: `
    <div class="modal d-block" tabindex="-1" role="dialog" aria-modal="true" [attr.aria-label]="titulo()">
      <div class="modal-dialog modal-dialog-scrollable modal-dialog-centered"
           [class.modal-lg]="tamano() === 'lg'" [class.modal-xl]="tamano() === 'xl'">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title fs-5">{{ titulo() }}</h2>
            <button type="button" class="btn btn-sm btn-light ms-auto" aria-label="Cerrar" (click)="cerrar.emit()">
              <svg lucideIcon="X"></svg>
            </button>
          </div>
          <div class="modal-body">
            <ng-content />
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop show"></div>
  `,
})
export class Modal {
  readonly titulo = input.required<string>();
  readonly tamano = input<'md' | 'lg' | 'xl'>('md');
  readonly cerrar = output<void>();

  @HostListener('document:keydown.escape')
  protected alPresionarEscape(): void {
    this.cerrar.emit();
  }
}
