import { Injectable, signal } from '@angular/core';

export interface Confirmacion {
  titulo: string;
  mensaje: string;
  boton: string;
  responder: (aceptado: boolean) => void;
}

/** Diálogo de confirmación ("¿Eliminar...?") que devuelve una Promise con la respuesta. */
@Injectable({ providedIn: 'root' })
export class Dialogo {
  readonly actual = signal<Confirmacion | null>(null);

  confirmar(titulo: string, mensaje: string, boton = 'Eliminar'): Promise<boolean> {
    return new Promise((resolve) => {
      this.actual.set({
        titulo,
        mensaje,
        boton,
        responder: (aceptado) => {
          this.actual.set(null);
          resolve(aceptado);
        },
      });
    });
  }
}
