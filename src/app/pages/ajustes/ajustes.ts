import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Almacen } from '../../models/almacen';
import { Producto } from '../../models/catalogo';
import { Movimiento } from '../../models/operaciones';
import { AlmacenApi } from '../../services/almacen-api';
import { KardexApi } from '../../services/kardex-api';
import { BuscadorProducto } from '../../shared/buscador-producto';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { SelectorUnidades } from '../../shared/selector-unidades';

/**
 * Ajustes de inventario (ADMIN y GERENTE): positivo (hallazgo, con series nuevas si aplica)
 * o negativo (merma, daño, con las unidades que se dan de baja). El motivo es obligatorio.
 */
@Component({
  selector: 'app-ajustes',
  imports: [FormsModule, DatePipe, BuscadorProducto, SelectorUnidades, LucideDynamicIcon],
  templateUrl: './ajustes.html',
})
export class Ajustes {
  private readonly api = inject(KardexApi);
  private readonly notificador = inject(Notificador);

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly recientes = signal<Movimiento[]>([]);
  protected readonly producto = signal<Producto | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly guardando = signal(false);

  protected idAlmacen: number | null = null;
  protected tipo: 'POSITIVO' | 'NEGATIVO' = 'NEGATIVO';
  protected cantidad = 1;
  protected motivo = '';
  protected seriesTexto = '';
  protected idsUnidades: number[] = [];

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l.filter((a) => a.activo)));
    this.cargarRecientes();
  }

  protected series(): string[] {
    return this.seriesTexto.split(/\r?\n/).map((s) => s.trim()).filter((s) => s !== '');
  }

  /** Cantidad que se enviará: con serie se cuenta lo seleccionado o escrito. */
  protected cantidadFinal(): number {
    const p = this.producto();
    if (!p?.controlaSerie) {
      return this.cantidad;
    }
    return this.tipo === 'POSITIVO' ? this.series().length : this.idsUnidades.length;
  }

  protected guardar(): void {
    const p = this.producto();
    this.error.set(null);
    if (!p || !this.idAlmacen) {
      this.error.set('Seleccione el producto y el almacén.');
      return;
    }
    if (!this.motivo.trim()) {
      this.error.set('El motivo es obligatorio.');
      return;
    }
    if (!(this.cantidadFinal() >= 1)) {
      this.error.set(p.controlaSerie
        ? (this.tipo === 'POSITIVO' ? 'Escriba los números de serie nuevos.' : 'Seleccione las unidades a dar de baja.')
        : 'Ingrese la cantidad.');
      return;
    }
    this.guardando.set(true);
    this.api
      .ajustar({
        idProducto: p.idProducto,
        idAlmacen: this.idAlmacen,
        tipo: this.tipo,
        cantidad: this.cantidadFinal(),
        motivo: this.motivo.trim(),
        series: p.controlaSerie && this.tipo === 'POSITIVO' ? this.series() : null,
        idsUnidades: p.controlaSerie && this.tipo === 'NEGATIVO' ? this.idsUnidades : null,
      })
      .subscribe({
        next: (m) => {
          this.notificador.exito(`Ajuste registrado: ${m.sku} en ${m.almacen} queda con ${m.stockResultante}`);
          this.guardando.set(false);
          this.producto.set(null);
          this.cantidad = 1;
          this.motivo = '';
          this.seriesTexto = '';
          this.idsUnidades = [];
          this.cargarRecientes();
        },
        error: (err) => {
          this.error.set(mensajeError(err));
          this.guardando.set(false);
        },
      });
  }

  private cargarRecientes(): void {
    const ordenar = (a: Movimiento, b: Movimiento) => b.idMovimiento - a.idMovimiento;
    this.api.kardex({ tipo: 'AJUSTE_POSITIVO', page: 0, size: 200 }).subscribe((pos) =>
      this.api.kardex({ tipo: 'AJUSTE_NEGATIVO', page: 0, size: 200 }).subscribe((neg) =>
        this.recientes.set([...pos.contenido, ...neg.contenido].sort(ordenar).slice(0, 15)),
      ),
    );
  }
}
