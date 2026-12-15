import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Usuario } from '../../models/auth';
import { RolItem } from '../../models/usuario';
import { Sesion } from '../../security/sesion';
import { UsuarioApi } from '../../services/usuario-api';
import { Dialogo } from '../../shared/dialogo';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/** Gestión de usuarios (solo ADMIN). Eliminar = desactivar: el usuario queda inactivo y no puede ingresar. */
@Component({
  selector: 'app-usuarios',
  imports: [ReactiveFormsModule, Modal, DatePipe, LucideDynamicIcon],
  templateUrl: './usuarios.html',
})
export class Usuarios {
  private readonly api = inject(UsuarioApi);
  private readonly fb = inject(FormBuilder);
  private readonly notificador = inject(Notificador);
  private readonly dialogo = inject(Dialogo);
  protected readonly idActual = inject(Sesion).usuario()?.idUsuario;

  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly roles = signal<RolItem[]>([]);
  protected readonly cargando = signal(true);

  protected readonly editando = signal<number | null>(null);
  protected readonly guardando = signal(false);
  protected readonly errorForm = signal<string | null>(null);
  protected readonly form = this.fb.nonNullable.group({
    nombres: ['', [Validators.required, Validators.maxLength(100)]],
    apellidos: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    password: ['', [Validators.minLength(8), Validators.maxLength(72)]],
    idRol: [0, [Validators.required, Validators.min(1)]],
    activo: [true],
  });

  constructor() {
    this.cargar();
    this.api.roles().subscribe((r) => this.roles.set(r));
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.usuarios.set(lista);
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
    // al crear, la contraseña es obligatoria
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(8), Validators.maxLength(72)]);
    this.form.controls.password.updateValueAndValidity();
    this.errorForm.set(null);
    this.editando.set(0);
  }

  protected editar(u: Usuario): void {
    this.form.reset({ nombres: u.nombres, apellidos: u.apellidos, email: u.email, password: '', idRol: u.idRol, activo: u.activo });
    // al editar, la contraseña es opcional (vacía = no cambia)
    this.form.controls.password.setValidators([Validators.minLength(8), Validators.maxLength(72)]);
    this.form.controls.password.updateValueAndValidity();
    this.errorForm.set(null);
    this.editando.set(u.idUsuario);
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.editando();
    const v = this.form.getRawValue();
    this.guardando.set(true);
    const peticion = id
      ? this.api.actualizar(id, { ...v, password: v.password || null })
      : this.api.crear({ nombres: v.nombres, apellidos: v.apellidos, email: v.email, password: v.password, idRol: v.idRol });
    peticion.subscribe({
      next: () => {
        this.notificador.exito(id ? 'Usuario actualizado' : 'Usuario creado');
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

  protected async desactivar(u: Usuario): Promise<void> {
    const ok = await this.dialogo.confirmar('Desactivar usuario',
      `¿Desactivar a ${u.nombres} ${u.apellidos}? Ya no podrá iniciar sesión.`, 'Desactivar');
    if (!ok) {
      return;
    }
    this.api.desactivar(u.idUsuario).subscribe({
      next: () => {
        this.notificador.exito('Usuario desactivado');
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
