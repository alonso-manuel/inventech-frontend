import { Injectable, computed, signal } from '@angular/core';
import { LoginResponse, Rol, Usuario } from '../models/auth';

const CLAVE = 'inventech.sesion';

interface SesionGuardada {
  token: string;
  expiraEn: string;
  usuario: Usuario;
}

/**
 * Guarda la sesión (token JWT y usuario) en signals y en localStorage,
 * para que siga activa si se recarga la página. Si el token ya venció, se descarta.
 */
@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly datos = signal<SesionGuardada | null>(this.leer());

  readonly usuario = computed(() => this.datos()?.usuario ?? null);
  readonly token = computed(() => this.datos()?.token ?? null);
  readonly autenticado = computed(() => this.datos() !== null);
  readonly rol = computed<Rol | null>(() => this.datos()?.usuario.rol ?? null);
  readonly nombre = computed(() => {
    const u = this.usuario();
    return u ? `${u.nombres} ${u.apellidos}` : '';
  });

  iniciar(respuesta: LoginResponse): void {
    const sesion: SesionGuardada = {
      token: respuesta.token,
      expiraEn: respuesta.expiraEn,
      usuario: respuesta.usuario,
    };
    this.datos.set(sesion);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(sesion));
    } catch {
      // Si el navegador bloquea localStorage, la sesión dura solo mientras la pestaña esté abierta
    }
  }

  cerrar(): void {
    this.datos.set(null);
    try {
      localStorage.removeItem(CLAVE);
    } catch {
      // nada que limpiar
    }
  }

  /** true si el usuario tiene alguno de los roles indicados (sin roles = cualquier usuario autenticado). */
  tieneRol(...roles: Rol[]): boolean {
    const rol = this.rol();
    return rol !== null && (roles.length === 0 || roles.includes(rol));
  }

  /** true si el token ya venció (o vence en menos de un minuto). */
  vencida(): boolean {
    const expira = this.datos()?.expiraEn;
    return !expira || new Date(expira).getTime() - Date.now() < 60_000;
  }

  private leer(): SesionGuardada | null {
    try {
      const texto = localStorage.getItem(CLAVE);
      if (!texto) {
        return null;
      }
      const sesion = JSON.parse(texto) as SesionGuardada;
      if (new Date(sesion.expiraEn).getTime() <= Date.now()) {
        localStorage.removeItem(CLAVE);
        return null;
      }
      return sesion;
    } catch {
      return null;
    }
  }
}
