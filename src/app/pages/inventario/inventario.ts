import { Exportar, FiltrosReporte } from '../../shared/exportar';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Almacen, Inventario as FilaInventario } from '../../models/almacen';
import { StockBajo } from '../../models/operaciones';
import { Pagina } from '../../models/pagina';
import { AlmacenApi } from '../../services/almacen-api';
import { InventarioApi } from '../../services/inventario-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Stock por producto y almacén, con las alertas de stock bajo. */
@Component({
  selector: 'app-inventario',
  imports: [Exportar, FormsModule, RouterLink, DatePipe, Paginador],
  templateUrl: './inventario.html',
})
export class Inventario {
  private readonly api = inject(InventarioApi);
  private readonly notificador = inject(Notificador);

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly alertas = signal<StockBajo[]>([]);
  protected readonly pagina = signal<Pagina<FilaInventario> | null>(null);
  protected readonly verAlertas = signal(false);
  protected idAlmacen: number | null = null;
  protected texto = '';
  protected soloConStock = true;

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l));
    this.api.alertas().subscribe((l) => this.alertas.set(l));
    this.buscar(0);
  }

  protected aplicados: FiltrosReporte = {};

  protected buscar(numero: number): void {
    const filtros = { idAlmacen: this.idAlmacen, texto: this.texto.trim(), soloConStock: this.soloConStock };
    this.api
      .buscar({ ...filtros, page: numero, size: 20 })
      .subscribe({
        next: (p) => { this.aplicados = filtros; this.pagina.set(p); },
        error: (err) => this.notificador.error(mensajeError(err)),
      });
  }
}
