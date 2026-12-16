import { Exportar, FiltrosReporte } from '../../shared/exportar';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ROLES_OPERACION } from '../../layout/menu';
import { Almacen } from '../../models/almacen';
import { TrasladoResumen } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { Sesion } from '../../security/sesion';
import { AlmacenApi } from '../../services/almacen-api';
import { TrasladoApi } from '../../services/traslado-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Listado de traslados entre almacenes. */
@Component({
  selector: 'app-traslados',
  imports: [Exportar, FormsModule, RouterLink, DatePipe, Paginador],
  templateUrl: './traslados.html',
})
export class Traslados {
  private readonly api = inject(TrasladoApi);
  private readonly notificador = inject(Notificador);
  protected readonly puedeRegistrar = inject(Sesion).tieneRol(...ROLES_OPERACION);

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly pagina = signal<Pagina<TrasladoResumen> | null>(null);
  protected idAlmacen: number | null = null;
  protected desde = '';
  protected hasta = '';

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l));
    this.buscar(0);
  }

  protected aplicados: FiltrosReporte = {};

  protected buscar(numero: number): void {
    const filtros = { idAlmacen: this.idAlmacen, desde: this.desde, hasta: this.hasta };
    this.api.buscar({ ...filtros, page: numero, size: 15 }).subscribe({
      next: (p) => { this.aplicados = filtros; this.pagina.set(p); },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }
}
