import { Exportar, FiltrosReporte } from '../../shared/exportar';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Pagina } from '../../models/pagina';
import { Auditoria as RegistroAuditoria } from '../../models/usuario';
import { AuditoriaApi } from '../../services/auditoria-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Consulta de la auditoría (ADMIN y AUDITOR): accesos y operaciones, con filtros y paginación. */
@Component({
  selector: 'app-auditoria',
  imports: [Exportar, FormsModule, DatePipe, Paginador],
  templateUrl: './auditoria.html',
})
export class Auditoria {
  private readonly api = inject(AuditoriaApi);
  private readonly notificador = inject(Notificador);

  protected readonly acciones = ['LOGIN_EXITOSO', 'LOGIN_FALLIDO', 'CREAR', 'ACTUALIZAR', 'ELIMINAR', 'ANULAR'];
  protected accion = '';
  protected desde = '';
  protected hasta = '';
  protected readonly pagina = signal<Pagina<RegistroAuditoria> | null>(null);
  protected readonly cargando = signal(false);

  constructor() {
    this.buscar(0);
  }

  protected aplicados: FiltrosReporte = {};

  protected buscar(numero = 0): void {
    const filtros = { accion: this.accion, desde: this.desde, hasta: this.hasta };
    this.cargando.set(true);
    this.api.buscar({ ...filtros, page: numero, size: 20 }).subscribe({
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

  protected limpiar(): void {
    this.accion = '';
    this.desde = '';
    this.hasta = '';
    this.buscar(0);
  }

  protected color(accion: string): string {
    switch (accion) {
      case 'LOGIN_FALLIDO':
      case 'ELIMINAR':
      case 'ANULAR':
        return 'text-bg-danger';
      case 'LOGIN_EXITOSO':
        return 'text-bg-success';
      case 'CREAR':
        return 'text-bg-primary';
      default:
        return 'text-bg-secondary';
    }
  }
}
