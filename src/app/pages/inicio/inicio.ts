import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Dashboard, TIPOS_MOVIMIENTO } from '../../models/operaciones';
import { Sesion } from '../../security/sesion';
import { KardexApi } from '../../services/kardex-api';
import { mensajeError } from '../../shared/mensaje-error';

/** Panel principal (dashboard): indicadores del inventario, valor por almacén y últimos movimientos. */
@Component({
  selector: 'app-inicio',
  imports: [RouterLink, DecimalPipe, DatePipe, LucideDynamicIcon],
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly sesion = inject(Sesion);
  protected readonly datos = signal<Dashboard | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly tipos = TIPOS_MOVIMIENTO;

  constructor() {
    inject(KardexApi).dashboard().subscribe({
      next: (d) => this.datos.set(d),
      error: (err) => this.error.set(mensajeError(err)),
    });
  }

  /** Porcentaje del valor total que representa un almacén (para la barra). */
  protected porcentaje(valor: number): number {
    const total = this.datos()?.valorInventarioPen ?? 0;
    return total > 0 ? Math.round((valor / total) * 100) : 0;
  }
}
