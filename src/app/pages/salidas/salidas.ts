import { Exportar, FiltrosReporte } from '../../shared/exportar';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ROLES_OPERACION } from '../../layout/menu';
import { Almacen } from '../../models/almacen';
import { SalidaResumen } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { Sesion } from '../../security/sesion';
import { AlmacenApi } from '../../services/almacen-api';
import { SalidaApi } from '../../services/salida-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Listado de salidas (ventas, despachos y armados). */
@Component({
  selector: 'app-salidas',
  imports: [Exportar, FormsModule, RouterLink, DatePipe, Paginador],
  templateUrl: './salidas.html',
})
export class Salidas {
  private readonly api = inject(SalidaApi);
  private readonly notificador = inject(Notificador);
  protected readonly puedeRegistrar = inject(Sesion).tieneRol(...ROLES_OPERACION);

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly pagina = signal<Pagina<SalidaResumen> | null>(null);
  protected readonly cargando = signal(false);
  protected tipo = '';
  protected estado = '';
  protected idAlmacen: number | null = null;
  protected desde = '';
  protected hasta = '';

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l));
    this.buscar(0);
  }

  protected aplicados: FiltrosReporte = {};

  protected buscar(numero: number): void {
    const filtros = { tipo: this.tipo, estado: this.estado, idAlmacen: this.idAlmacen, desde: this.desde, hasta: this.hasta };
    this.cargando.set(true);
    this.api
      .buscar({ ...filtros, page: numero, size: 15 })
      .subscribe({
        next: (p) => {
          this.aplicados = filtros;
          this.pagina.set(p);
          this.cargando.set(false);
        },
        error: (err) => {
          this.notificador.error(mensajeError(err));
          this.cargando.set(false);
        },
      });
  }
}
