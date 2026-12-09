import { HttpErrorResponse } from '@angular/common/http';

/**
 * Convierte un error HTTP en un mensaje para el usuario.
 * El backend responde ProblemDetail: { title, status, detail, errores? }.
 */
export function mensajeError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Ocurrió un error inesperado';
  }
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifique que el backend esté en ejecución.';
  }
  const cuerpo = error.error as { detail?: string; errores?: Record<string, string> } | null;
  if (cuerpo?.errores) {
    return Object.values(cuerpo.errores).join('. ');
  }
  return cuerpo?.detail ?? `Error ${error.status}`;
}
