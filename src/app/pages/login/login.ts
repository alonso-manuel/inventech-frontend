import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthApi } from '../../services/auth-api';
import { Sesion } from '../../security/sesion';
import { mensajeError } from '../../shared/mensaje-error';

/** Inicio de sesión: envía correo y contraseña a POST /api/auth/login y guarda el token JWT. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, LucideDynamicIcon],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authApi = inject(AuthApi);
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);

  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly sesionExpirada = inject(ActivatedRoute).snapshot.queryParamMap.has('expirada');
  protected readonly verPassword = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected ingresar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.authApi.login(this.form.getRawValue()).subscribe({
      next: (respuesta) => {
        this.sesion.iniciar(respuesta);
        this.router.navigate(['/inicio']);
      },
      error: (err) => {
        this.error.set(mensajeError(err));
        this.cargando.set(false);
      },
    });
  }

  protected invalido(campo: 'email' | 'password'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }
}
