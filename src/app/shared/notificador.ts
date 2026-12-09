import { Injectable, signal } from '@angular/core';

export interface Notificacion {
  id: number;
  tipo: 'success' | 'danger' | 'warning' | 'info';
  mensaje: string;
}

/** Mensajes breves (toasts) que se muestran en la esquina y desaparecen solos. */
@Injectable({ providedIn: 'root' })
export class Notificador {
  private contador = 0;
  readonly lista = signal<Notificacion[]>([]);

  exito(mensaje: string): void {
    this.agregar('success', mensaje);
  }

  error(mensaje: string): void {
    this.agregar('danger', mensaje, 7000);
  }

  quitar(id: number): void {
    this.lista.update((l) => l.filter((n) => n.id !== id));
  }

  private agregar(tipo: Notificacion['tipo'], mensaje: string, duracion = 4000): void {
    const id = ++this.contador;
    this.lista.update((l) => [...l, { id, tipo, mensaje }]);
    setTimeout(() => this.quitar(id), duracion);
  }
}
