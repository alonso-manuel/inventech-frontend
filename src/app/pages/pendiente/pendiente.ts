import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

/** Página temporal para los módulos que se construyen en las fases 7 y 8. */
@Component({
  selector: 'app-pendiente',
  imports: [RouterLink],
  template: `
    <div class="text-center py-5">
      <i class="bi bi-cone-striped display-4 text-warning"></i>
      <h1 class="h4 mt-3">{{ titulo }}</h1>
      <p class="text-body-secondary">Este módulo está en construcción.</p>
      <a routerLink="/inicio" class="btn btn-outline-primary btn-sm">Volver al inicio</a>
    </div>
  `,
})
export class Pendiente {
  protected readonly titulo = (inject(ActivatedRoute).snapshot.data['titulo'] as string) ?? 'Módulo';
}
