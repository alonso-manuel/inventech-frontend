import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MENU } from '../../layout/menu';
import { Sesion } from '../../security/sesion';

/** Página de bienvenida con accesos directos según el rol (el dashboard con indicadores llega en la fase 8). */
@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly sesion = inject(Sesion);

  protected readonly accesos = computed(() => {
    this.sesion.rol();
    return MENU.flatMap((g) => g.opciones).filter((o) => this.sesion.tieneRol(...o.roles));
  });
}
