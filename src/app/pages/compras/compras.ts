import { Exportar, FiltrosReporte } from '../../shared/exportar';
import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ROLES_OPERACION } from '../../layout/menu';
import { Proveedor } from '../../models/almacen';
import { CompraResumen } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { Sesion } from '../../security/sesion';
import { CompraApi } from '../../services/compra-api';
import { ProveedorApi } from '../../services/proveedor-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Listado de compras con filtros por proveedor, estado y fechas. */
@Component({
  selector: 'app-compras',
  imports: [Exportar, FormsModule, RouterLink, DatePipe, DecimalPipe, Paginador],
  templateUrl: './compras.html',
})
export class Compras {
  private readonly api = inject(CompraApi);
  private readonly notificador = inject(Notificador);
  protected readonly puedeRegistrar = inject(Sesion).tieneRol(...ROLES_OPERACION);

  protected readonly proveedores = signal<Proveedor[]>([]);
  protected readonly pagina = signal<Pagina<CompraResumen> | null>(null);
  protected readonly cargando = signal(false);
  protected idProveedor: number | null = null;
  protected estado = '';
  protected desde = '';
  protected hasta = '';

  constructor() {
    inject(ProveedorApi).listar().subscribe((l) => this.proveedores.set(l));
    this.buscar(0);
  }

  protected aplicados: FiltrosReporte = {};

  protected buscar(numero: number): void {
    const filtros = { idProveedor: this.idProveedor, estado: this.estado, desde: this.desde, hasta: this.hasta };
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
