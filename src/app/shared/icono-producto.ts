import { Component, computed, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

const CATEGORIAS = [
  { patron: /aud[ií]fono|auricular|headset/i, icono: 'Headphones', color: 'violeta' },
  { patron: /teclado/i, icono: 'Keyboard', color: 'azul' },
  { patron: /mouse|rat[oó]n/i, icono: 'Mouse', color: 'turquesa' },
  { patron: /monitor/i, icono: 'Monitor', color: 'indigo' },
  { patron: /cable/i, icono: 'Cable', color: 'cian' },
  { patron: /cargador/i, icono: 'Plug', color: 'turquesa' },
  { patron: /memoria|\bram\b/i, icono: 'MemoryStick', color: 'violeta' },
  { patron: /almacenamiento|disco|\b(ssd|hdd)\b/i, icono: 'HardDrive', color: 'azul' },
];

@Component({
  selector: 'app-icono-producto',
  imports: [LucideDynamicIcon],
  host: { class: 'icono-caja', '[class]': 'estilo().color', 'aria-hidden': 'true' },
  template: '<svg [lucideIcon]="estilo().icono"></svg>',
})
export class IconoProducto {
  readonly categoria = input('');
  readonly subcategoria = input('');

  protected readonly estilo = computed(
    () =>
      CATEGORIAS.find((c) => c.patron.test(this.subcategoria())) ??
      CATEGORIAS.find((c) => c.patron.test(this.categoria())) ?? { icono: 'Package', color: '' },
  );
}
