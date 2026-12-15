import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Almacen } from '../../models/almacen';
import { Sesion } from '../../security/sesion';
import { AlmacenApi } from '../../services/almacen-api';
import { Dialogo } from '../../shared/dialogo';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/** Mantenimiento de almacenes: listar (GET), crear (POST), editar (PUT) y eliminar (DELETE). */
@Component({
  selector: 'app-almacenes',
  imports: [ReactiveFormsModule, Modal, LucideDynamicIcon],
  templateUrl: './almacenes.html',
})
export class Almacenes {
  private readonly api = inject(AlmacenApi);
  private readonly fb = inject(FormBuilder);
  private readonly notificador = inject(Notificador);
  private readonly dialogo = inject(Dialogo);
  protected readonly puedeEditar = inject(Sesion).tieneRol('ADMIN', 'GERENTE');

  protected readonly items = signal<Almacen[]>([]);
  protected readonly cargando = signal(true);
  protected readonly filtro = signal('');
  protected readonly filtrados = computed(() => {
    const texto = this.filtro().trim().toLowerCase();
    return texto ? this.items().filter((i) => i.nombre.toLowerCase().includes(texto)) : this.items();
  });

  /** null = modal cerrado; 0 = nuevo; otro = id en edición. */
  protected readonly editando = signal<number | null>(null);
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal<string | null>(null);
  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(60)]],
    direccion: ['', [Validators.maxLength(200)]],
    activo: [true],
  });

  constructor() {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.items.set(lista);
        this.cargando.set(false);
      },
      error: (err) => {
        this.notificador.error(mensajeError(err));
        this.cargando.set(false);
      },
    });
  }

  protected nuevo(): void {
    this.form.reset();
    this.errorForm.set(null);
    this.editando.set(0);
  }

  protected editar(item: Almacen): void {
    this.form.reset({
      nombre: item.nombre,
      direccion: item.direccion ?? '',
      activo: item.activo,
    });
    this.errorForm.set(null);
    this.editando.set(item.idAlmacen);
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.editando();
    const datos = this.form.getRawValue();
    this.guardando.set(true);
    const peticion = id ? this.api.actualizar(id, datos) : this.api.crear(datos);
    peticion.subscribe({
      next: () => {
        this.notificador.exito(id ? 'Almacén actualizado' : 'Almacén creado');
        this.guardando.set(false);
        this.editando.set(null);
        this.cargar();
      },
      error: (err) => {
        this.errorForm.set(mensajeError(err));
        this.guardando.set(false);
      },
    });
  }

  protected async eliminar(item: Almacen): Promise<void> {
    const ok = await this.dialogo.confirmar('Eliminar almacén', `¿Eliminar "${item.nombre}"? Esta acción no se puede deshacer.`);
    if (!ok) {
      return;
    }
    this.api.eliminar(item.idAlmacen).subscribe({
      next: () => {
        this.notificador.exito('Almacén eliminado');
        this.cargar();
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }
}
