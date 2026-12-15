import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Almacen } from '../../models/almacen';
import { AlmacenApi } from '../../services/almacen-api';
import { TrasladoApi } from '../../services/traslado-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { LineaMovimiento, LineasMovimiento, aDetalle, validarLineas } from '../salidas/lineas-movimiento';

/** Registro de traslado entre dos almacenes. */
@Component({
  selector: 'app-traslado-form',
  imports: [ReactiveFormsModule, RouterLink, LineasMovimiento, LucideDynamicIcon],
  templateUrl: './traslado-form.html',
})
export class TrasladoForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(TrasladoApi);
  private readonly notificador = inject(Notificador);
  private readonly router = inject(Router);

  protected readonly almacenes = signal<Almacen[]>([]);
  protected readonly lineas = signal<LineaMovimiento[]>([]);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    idAlmacenOrigen: [0, [Validators.min(1)]],
    idAlmacenDestino: [0, [Validators.min(1)]],
    observacion: ['', [Validators.maxLength(300)]],
  });
  protected readonly idOrigen = toSignal(this.form.controls.idAlmacenOrigen.valueChanges, { initialValue: 0 });

  constructor() {
    inject(AlmacenApi).listar().subscribe((l) => this.almacenes.set(l.filter((a) => a.activo)));
  }

  protected guardar(): void {
    const v = this.form.getRawValue();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Seleccione el almacén de origen y el de destino.');
      return;
    }
    if (v.idAlmacenOrigen === v.idAlmacenDestino) {
      this.error.set('El almacén de origen y el de destino deben ser distintos.');
      return;
    }
    const problema = validarLineas(this.lineas());
    if (problema) {
      this.error.set(problema);
      return;
    }
    this.guardando.set(true);
    this.error.set(null);
    this.api
      .registrar({ ...v, observacion: v.observacion || null, detalles: aDetalle(this.lineas()) })
      .subscribe({
        next: (t) => {
          this.notificador.exito(`Traslado N° ${t.idTraslado} registrado`);
          this.router.navigate(['/traslados', t.idTraslado]);
        },
        error: (err) => {
          this.error.set(mensajeError(err));
          this.guardando.set(false);
        },
      });
  }
}
