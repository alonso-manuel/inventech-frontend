import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models/auth';
import { Sesion } from './sesion';

/**
 * Restringe una ruta a ciertos roles, leídos de data.roles en la definición de la ruta:
 * { path: 'usuarios', canActivate: [rolGuard], data: { roles: ['ADMIN'] } }
 * Si el rol no tiene permiso, vuelve al inicio.
 */
export const rolGuard: CanActivateFn = (route) => {
  const roles = (route.data['roles'] as Rol[] | undefined) ?? [];
  return inject(Sesion).tieneRol(...roles) ? true : inject(Router).createUrlTree(['/inicio']);
};
