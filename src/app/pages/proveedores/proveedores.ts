import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { Proveedor } from '../../models/almacen';
import { Sesion } from '../../security/sesion';
import { ProveedorApi } from '../../services/proveedor-api';
import { Dialogo } from '../../shared/dialogo';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/** Mantenimiento de proveedores con búsqueda en el servidor (RUC, razón social o nombre comercial). */
@Component({
  selector: 'app-proveedores',
  imports: [ReactiveFormsModule, Modal, LucideDynamicIcon],
  templateUrl: './proveedores.html',
})
export class Proveedores {
  private readonly api = inject(ProveedorApi);
  private readonly fb = inject(FormBuilder);
  private readonly notificador = inject(Notificador);
  private readonly dialogo = inject(Dialogo);
  protected readonly puedeEditar = inject(Sesion).tieneRol('ADMIN', 'GERENTE');

  protected readonly items = signal<Proveedor[]>([]);
  protected readonly cargando = signal(true);
  private readonly busqueda = new Subject<string>();
  private texto = '';

  protected readonly editando = signal<number | null>(null);
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal<string | null>(null);
  protected readonly form = this.fb.nonNullable.group({
    ruc: ['', [Validators.required, Validators.pattern(/^(10|15|17|20)\d{9}$/)]],
    razonSocial: ['', [Validators.required, Validators.maxLength(150)]],
    nombreComercial: ['', [Validators.maxLength(100)]],
    telefono: ['', [Validators.maxLength(20)]],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    direccion: ['', [Validators.maxLength(200)]],
    activo: [true],
  });

  constructor() {
    // Espera 300 ms después de la última tecla antes de consultar al backend
    this.busqueda
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((texto) => {
          this.texto = texto;
          this.cargando.set(true);
          return this.api.listar(texto);
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe({
        next: (lista) => {
          this.items.set(lista);
          this.cargando.set(false);
        },
        error: (err) => this.notificador.error(mensajeError(err)),
      });
    this.cargar();
  }

  protected buscar(texto: string): void {
    this.busqueda.next(texto.trim());
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.api.listar(this.texto).subscribe({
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
    this.form.controls.ruc.enable();
    this.errorForm.set(null);
    this.editando.set(0);
  }

  protected editar(p: Proveedor): void {
    this.form.reset({
      ruc: p.ruc,
      razonSocial: p.razonSocial,
      nombreComercial: p.nombreComercial ?? '',
      telefono: p.telefono ?? '',
      email: p.email ?? '',
      direccion: p.direccion ?? '',
      activo: p.activo,
    });
    this.errorForm.set(null);
    this.editando.set(p.idProveedor);
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.editando();
    const datos = this.form.getRawValue();
    this.guardando.set(true);
    (id ? this.api.actualizar(id, datos) : this.api.crear(datos)).subscribe({
      next: () => {
        this.notificador.exito(id ? 'Proveedor actualizado' : 'Proveedor creado');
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

  protected async eliminar(p: Proveedor): Promise<void> {
    if (!(await this.dialogo.confirmar('Eliminar proveedor', `¿Eliminar a "${p.razonSocial}"?`))) {
      return;
    }
    this.api.eliminar(p.idProveedor).subscribe({
      next: () => {
        this.notificador.exito('Proveedor eliminado');
        this.cargar();
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[campo];
    return c.invalid && c.touched;
  }
}
