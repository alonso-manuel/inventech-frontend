import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Caracteristica, Categoria, Subcategoria } from '../../models/catalogo';
import { CaracteristicaApi } from '../../services/caracteristica-api';
import { CategoriaApi } from '../../services/categoria-api';
import { SubcategoriaApi } from '../../services/subcategoria-api';
import { Dialogo } from '../../shared/dialogo';
import { mensajeError } from '../../shared/mensaje-error';
import { Modal } from '../../shared/modal';
import { Notificador } from '../../shared/notificador';

/**
 * Categorías y sus subcategorías en una misma pantalla.
 * Cada subcategoría define su plantilla de ficha técnica (qué características aplican a sus productos).
 */
@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule, Modal, LucideDynamicIcon],
  templateUrl: './categorias.html',
})
export class Categorias {
  private readonly categoriaApi = inject(CategoriaApi);
  private readonly subcategoriaApi = inject(SubcategoriaApi);
  private readonly caracteristicaApi = inject(CaracteristicaApi);
  private readonly fb = inject(FormBuilder);
  private readonly notificador = inject(Notificador);
  private readonly dialogo = inject(Dialogo);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly subcategorias = signal<Subcategoria[]>([]);
  protected readonly caracteristicas = signal<Caracteristica[]>([]);
  protected readonly seleccionada = signal<Categoria | null>(null);

  // ---- formulario de categoría
  protected readonly editandoCategoria = signal<number | null>(null);
  protected readonly formCategoria = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(50)]],
    activo: [true],
  });

  // ---- formulario de subcategoría (con plantilla)
  protected readonly editandoSub = signal<number | null>(null);
  protected readonly plantilla = signal<Set<number>>(new Set());
  protected readonly formSub = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(60)]],
    activo: [true],
  });

  protected readonly guardando = signal(false);
  protected readonly errorForm = signal<string | null>(null);
  protected readonly totalPlantilla = computed(() => this.plantilla().size);

  constructor() {
    this.cargarCategorias();
    this.caracteristicaApi.listar().subscribe((lista) => this.caracteristicas.set(lista));
  }

  // ======================================================== categorías
  protected cargarCategorias(): void {
    this.categoriaApi.listar().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        const actual = this.seleccionada();
        if (actual) {
          this.seleccionar(lista.find((c) => c.idCategoria === actual.idCategoria) ?? null);
        }
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }

  protected seleccionar(categoria: Categoria | null): void {
    this.seleccionada.set(categoria);
    this.subcategorias.set([]);
    if (categoria) {
      this.subcategoriaApi.listar(categoria.idCategoria).subscribe((lista) => this.subcategorias.set(lista));
    }
  }

  protected nuevaCategoria(): void {
    this.formCategoria.reset();
    this.errorForm.set(null);
    this.editandoCategoria.set(0);
  }

  protected editarCategoria(c: Categoria, evento: Event): void {
    evento.stopPropagation();
    this.formCategoria.reset({ nombre: c.nombre, activo: c.activo });
    this.errorForm.set(null);
    this.editandoCategoria.set(c.idCategoria);
  }

  protected guardarCategoria(): void {
    if (this.formCategoria.invalid) {
      this.formCategoria.markAllAsTouched();
      return;
    }
    const id = this.editandoCategoria();
    const datos = this.formCategoria.getRawValue();
    this.guardando.set(true);
    (id ? this.categoriaApi.actualizar(id, datos) : this.categoriaApi.crear(datos)).subscribe({
      next: () => {
        this.notificador.exito(id ? 'Categoría actualizada' : 'Categoría creada');
        this.guardando.set(false);
        this.editandoCategoria.set(null);
        this.cargarCategorias();
      },
      error: (err) => {
        this.errorForm.set(mensajeError(err));
        this.guardando.set(false);
      },
    });
  }

  protected async eliminarCategoria(c: Categoria, evento: Event): Promise<void> {
    evento.stopPropagation();
    if (!(await this.dialogo.confirmar('Eliminar categoría', `¿Eliminar la categoría "${c.nombre}"?`))) {
      return;
    }
    this.categoriaApi.eliminar(c.idCategoria).subscribe({
      next: () => {
        this.notificador.exito('Categoría eliminada');
        if (this.seleccionada()?.idCategoria === c.idCategoria) {
          this.seleccionar(null);
        }
        this.cargarCategorias();
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }

  // ======================================================== subcategorías
  protected nuevaSub(): void {
    this.formSub.reset();
    this.plantilla.set(new Set());
    this.errorForm.set(null);
    this.editandoSub.set(0);
  }

  protected editarSub(s: Subcategoria): void {
    // el listado no trae la plantilla: se pide el detalle
    this.subcategoriaApi.obtener(s.idSubcategoria).subscribe({
      next: (detalle) => {
        this.formSub.reset({ nombre: detalle.nombre, activo: detalle.activo });
        this.plantilla.set(new Set((detalle.caracteristicas ?? []).map((c) => c.idCaracteristica)));
        this.errorForm.set(null);
        this.editandoSub.set(detalle.idSubcategoria);
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }

  protected alternar(idCaracteristica: number): void {
    this.plantilla.update((actual) => {
      const nuevo = new Set(actual);
      if (nuevo.has(idCaracteristica)) {
        nuevo.delete(idCaracteristica);
      } else {
        nuevo.add(idCaracteristica);
      }
      return nuevo;
    });
  }

  protected guardarSub(): void {
    const categoria = this.seleccionada();
    if (!categoria || this.formSub.invalid) {
      this.formSub.markAllAsTouched();
      return;
    }
    const id = this.editandoSub();
    const datos = {
      ...this.formSub.getRawValue(),
      idCategoria: categoria.idCategoria,
      idsCaracteristicas: [...this.plantilla()],
    };
    this.guardando.set(true);
    (id ? this.subcategoriaApi.actualizar(id, datos) : this.subcategoriaApi.crear(datos)).subscribe({
      next: () => {
        this.notificador.exito(id ? 'Subcategoría actualizada' : 'Subcategoría creada');
        this.guardando.set(false);
        this.editandoSub.set(null);
        this.seleccionar(categoria);
      },
      error: (err) => {
        this.errorForm.set(mensajeError(err));
        this.guardando.set(false);
      },
    });
  }

  protected async eliminarSub(s: Subcategoria): Promise<void> {
    if (!(await this.dialogo.confirmar('Eliminar subcategoría', `¿Eliminar la subcategoría "${s.nombre}"?`))) {
      return;
    }
    this.subcategoriaApi.eliminar(s.idSubcategoria).subscribe({
      next: () => {
        this.notificador.exito('Subcategoría eliminada');
        this.seleccionar(this.seleccionada());
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }
}
