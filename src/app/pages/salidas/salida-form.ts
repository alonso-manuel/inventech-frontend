import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Almacen } from '../../models/almacen';
import { AlmacenApi } from '../../services/almacen-api';
import { SalidaApi } from '../../services/salida-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { LineaMovimiento, LineasMovimiento, aDetalle, validarLineas } from './lineas-movimiento';

/** Registro de salida: tipo, almacén de origen y productos (con serie: se eligen las unidades). */
@Component({
  selector: 'app-salida-form',
  imports: [ReactiveFormsModule, RouterLink, LineasMovimiento, LucideDynamicIcon],
  templateUrl: './salida-form.html',
})
export class SalidaForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(SalidaApi);
  private readonly notificador = inject(Notificador);
  private readonly router = inject(Router);

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly lineas = signal<LineaMovimiento[]>([]);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    tipo: ['VENTA' as 'VENTA' | 'DESPACHO' | 'ARMADO'],
    idAlmacen: [0, [Validators.min(1)]],
    documentoReferencia: ['', [Validators.maxLength(30)]],
    destinatario: ['', [Validators.maxLength(150)]],
    observacion: ['', [Validators.maxLength(300)]],
  });
  protected readonly idAlmacen = toSignal(this.form.controls.idAlmacen.valueChanges, { initialValue: 0 });

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l.filter((a) => a.activo)));
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Seleccione el almacén de origen.');
      return;
    }
    const problema = validarLineas(this.lineas());
    if (problema) {
      this.error.set(problema);
      return;
    }
    const v = this.form.getRawValue();
    this.guardando.set(true);
    this.error.set(null);
    this.api
      .registrar({
        tipo: v.tipo,
        idAlmacen: v.idAlmacen,
        documentoReferencia: v.documentoReferencia || null,
        destinatario: v.destinatario || null,
        observacion: v.observacion || null,
        detalles: aDetalle(this.lineas()),
      })
      .subscribe({
        next: (s) => {
          this.notificador.exito(`Salida N° ${s.idSalida} registrada`);
          this.router.navigate(['/salidas', s.idSalida]);
        },
        error: (err) => {
          this.error.set(mensajeError(err));
          this.guardando.set(false);
        },
      });
  }
}
