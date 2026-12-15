import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';
import { Sesion } from '../security/sesion';
import { MENU } from './menu';
import { Avisos } from '../shared/avisos';

/** Estructura de las páginas internas: barra de navegación con el menú según el rol y el contenido. */
@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NgTemplateOutlet,
    Avisos,
    LucideDynamicIcon,
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  protected readonly sesion = inject(Sesion);
  private readonly router = inject(Router);

  /** Grupos del menú con solo las opciones que el rol puede ver. */
  protected readonly menu = computed(() => {
    this.sesion.rol(); // recalcula si cambia el usuario
    return MENU.map((g) => ({
      titulo: g.titulo,
      opciones: g.opciones.filter((o) => this.sesion.tieneRol(...o.roles)),
    })).filter((g) => g.opciones.length > 0);
  });

  protected cerrarSesion(): void {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
