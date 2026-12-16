import { Component, inject, input, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { API_URL } from '../core/api.config';
import { Notificador } from './notificador';
import { parametros } from './parametros';

export type FiltrosReporte = Parameters<typeof parametros>[0];

@Component({
  selector: 'app-exportar',
  template: `
    <span class="d-inline-flex gap-2">
      @if (!id() && modulo() !== 'kardex') {
        <button type="button" class="btn btn-sm btn-outline-success" [disabled]="!disponible() || ocupado()"
                (click)="descargar('excel')" title="Descargar todos los resultados filtrados">
          <i class="bi bi-file-earmark-excel"></i> {{ ocupado() === 'excel' ? 'Generando…' : 'Exportar Excel' }}
        </button>
      }
      @if (modulo() !== 'unidades' && modulo() !== 'proveedores') {
        <button type="button" class="btn btn-sm btn-outline-danger" [disabled]="!disponible() || ocupado()"
                (click)="descargar('pdf')" [title]="id() ? 'Documento #' + id() : 'Reporte filtrado'">
          <i class="bi bi-file-earmark-pdf"></i> {{ ocupado() === 'pdf' ? 'Generando…' : id() ? 'PDF' : 'Exportar PDF' }}
        </button>
      }
    </span>`
})
export class Exportar {
  readonly modulo = input.required<string>();
  readonly filtros = input<FiltrosReporte>({});
  readonly disponible = input(true);
  readonly id = input<number>();
  protected readonly ocupado = signal('');
  private readonly http = inject(HttpClient);
  private readonly avisos = inject(Notificador);

  protected descargar(formato: 'excel' | 'pdf'): void {
    const id = this.id();
    const modulo = this.modulo();
    const ruta = id ? modulo + '/' + id : modulo;
    this.ocupado.set(formato);
    this.http.get(`${API_URL}/reportes/${ruta}/${formato}`, {
      params: parametros(this.filtros()), responseType: 'blob'
    }).pipe(finalize(() => this.ocupado.set(''))).subscribe({
      next: archivo => {
        if (!archivo?.size) return this.avisos.error('No hay registros para exportar.');
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(archivo);
        const fecha = new Date().toLocaleDateString('sv-SE').replaceAll('-', '');
        enlace.download = `Inventech_${ruta.replace('/', '_')}_${fecha}.${formato === 'excel' ? 'xlsx' : 'pdf'}`;
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(enlace.href), 30000);
      },
      error: () => this.avisos.error('No se pudo generar el reporte. Revisa los filtros y tu sesión.'),
    });
  }
}
