import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Caracteristica } from '../../models/catalogo';
import { Sesion } from '../../security/sesion';
import { CaracteristicaApi } from '../../services/caracteristica-api';
import { Dialogo } from '../../shared/dialogo';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/** Mantenimiento de características: listar (GET), crear (POST), editar (PUT) y eliminar (DELETE). */
@Component({
  selector: 'app-caracteristicas',
  imports: [ReactiveFormsModule, Modal, LucideDynamicIcon],
  templateUrl: './caracteristicas.html',
})
export class Caracteristicas {
  private readonly api = inject(CaracteristicaApi);
  private readonly fb = inject(FormBuilder);
  private readonly notificador = inject(Notificador);
  private readonly dialogo = inject(Dialogo);
  protected readonly puedeEditar = inject(Sesion).tieneRol('ADMIN', 'GERENTE');

  protected readonly items = signal<Caracteristica[]>([]);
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
    nombre: ['', [Validators.required, Validators.maxLength(50)]],
    esFiltro: [false],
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

  protected editar(item: Caracteristica): void {
    this.form.reset({
      nombre: item.nombre,
      esFiltro: item.esFiltro,
    });
    this.errorForm.set(null);
    this.editando.set(item.idCaracteristica);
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
        this.notificador.exito(id ? 'Característica actualizada' : 'Característica creada');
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

  protected async eliminar(item: Caracteristica): Promise<void> {
    const ok = await this.dialogo.confirmar('Eliminar característica', `¿Eliminar "${item.nombre}"? Esta acción no se puede deshacer.`);
    if (!ok) {
      return;
    }
    this.api.eliminar(item.idCaracteristica).subscribe({
      next: () => {
        this.notificador.exito('Característica eliminada');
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
