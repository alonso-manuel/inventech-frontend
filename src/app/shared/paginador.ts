import { Component, computed, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { Pagina } from '../models/pagina';

/** Controles de paginación para las respuestas paginadas del backend. */
@Component({
  selector: 'app-paginador',
  imports: [LucideDynamicIcon],
  template: `
    @if (pagina(); as p) {
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
        <small class="text-body-secondary">
          @if (p.totalElementos > 0) {
            Mostrando {{ p.pagina * p.tamanio + 1 }}–{{ p.pagina * p.tamanio + p.contenido.length }}
            de {{ p.totalElementos }}
          } @else {
            Sin resultados
          }
        </small>
        @if (p.totalPaginas > 1) {
          <nav aria-label="Paginación">
            <ul class="pagination pagination-sm mb-0">
              <li class="page-item" [class.disabled]="p.pagina === 0">
                <button type="button" class="page-link" (click)="ir(p.pagina - 1)" aria-label="Anterior"
                        [disabled]="p.pagina === 0"><svg lucideIcon="ChevronLeft"></svg></button>
              </li>
              @for (n of numeros(); track n) {
                <li class="page-item" [class.active]="n === p.pagina">
                  <button type="button" class="page-link" (click)="ir(n)"
                          [attr.aria-current]="n === p.pagina ? 'page' : null">{{ n + 1 }}</button>
                </li>
              }
              <li class="page-item" [class.disabled]="p.pagina >= p.totalPaginas - 1">
                <button type="button" class="page-link" (click)="ir(p.pagina + 1)" aria-label="Siguiente"
                        [disabled]="p.pagina >= p.totalPaginas - 1"><svg lucideIcon="ChevronRight"></svg></button>
              </li>
            </ul>
          </nav>
        }
      </div>
    }
  `,
})
export class Paginador {
  readonly pagina = input<Pagina<unknown> | null>(null);
  readonly cambiar = output<number>();

  /** Hasta 5 números de página alrededor de la actual. */
  protected readonly numeros = computed(() => {
    const p = this.pagina();
    if (!p) {
      return [];
    }
    const inicio = Math.max(0, Math.min(p.pagina - 2, p.totalPaginas - 5));
    const fin = Math.min(p.totalPaginas, inicio + 5);
    return Array.from({ length: fin - inicio }, (_, i) => inicio + i);
  });

  protected ir(numero: number): void {
    const p = this.pagina();
    if (p && numero >= 0 && numero < p.totalPaginas && numero !== p.pagina) {
      this.cambiar.emit(numero);
    }
  }
}
