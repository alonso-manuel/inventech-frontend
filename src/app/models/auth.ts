/** Roles del sistema (tabla rol). */
export type Rol = 'ADMIN' | 'GERENTE' | 'ALMACENERO' | 'AUDITOR';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Usuario {
  idUsuario: number;
  nombres: string;
  apellidos: string;
  email: string;
  idRol: number;
  rol: Rol;
  activo: boolean;
  fechaCreacion: string;
  ultimoAcceso: string | null;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  expiraEn: string;
  usuario: Usuario;
}
