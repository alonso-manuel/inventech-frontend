import { Rol } from './auth';

export interface RolItem {
  idRol: number;
  nombre: Rol;
  descripcion: string;
}

export interface UsuarioRequest {
  nombres: string;
  apellidos: string;
  email: string;
  password: string;
  idRol: number;
}

export interface UsuarioUpdateRequest {
  nombres: string;
  apellidos: string;
  email: string;
  idRol: number;
  activo: boolean;
  /** Opcional: si se envía vacío, la contraseña no cambia. */
  password: string | null;
}

export interface Auditoria {
  idAuditoria: number;
  usuario: string | null;
  emailIntento: string | null;
  accion: string;
  entidad: string | null;
  idEntidad: number | null;
  detalle: string | null;
  ip: string | null;
  fecha: string;
}
