import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sesion } from './sesion';

/** Solo deja pasar si hay una sesión activa; si no, redirige al login. */
export const authGuard: CanActivateFn = () => {
  const sesion = inject(Sesion);
  if (sesion.autenticado() && !sesion.vencida()) {
    return true;
  }
  sesion.cerrar();
  return inject(Router).createUrlTree(['/login']);
};

/** Evita entrar al login si ya hay sesión: lleva al inicio. */
export const invitadoGuard: CanActivateFn = () => {
  const sesion = inject(Sesion);
  return sesion.autenticado() && !sesion.vencida() ? inject(Router).createUrlTree(['/inicio']) : true;
};
