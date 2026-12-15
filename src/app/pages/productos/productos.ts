import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { IconoProducto } from '../../shared/icono-producto';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { Categoria, Marca, ProductoResumen, Subcategoria } from '../../models/catalogo';
import { Pagina } from '../../models/pagina';
import { Sesion } from '../../security/sesion';
import { CategoriaApi } from '../../services/categoria-api';
import { MarcaApi } from '../../services/marca-api';
import { ProductoApi } from '../../services/producto-api';
import { SubcategoriaApi } from '../../services/subcategoria-api';
import { Dialogo } from '../../shared/dialogo';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';
import { Paginador } from '../../shared/paginador';

/** Catálogo de productos: búsqueda en el servidor (debounce), filtros y paginación. */
@Component({
  selector: 'app-productos',
  imports: [FormsModule, RouterLink, DecimalPipe, Paginador, IconoProducto, LucideDynamicIcon],
  templateUrl: './productos.html',
})
export class Productos {
  private readonly productoApi = inject(ProductoApi);
  private readonly subcategoriaApi = inject(SubcategoriaApi);
  private readonly notificador = inject(Notificador);
  private readonly dialogo = inject(Dialogo);
  protected readonly puedeEditar = inject(Sesion).tieneRol('ADMIN', 'GERENTE');

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly subcategorias = signal<Subcategoria[]>([]);
  protected readonly marcas = signal<Marca[]>([]);
  protected readonly pagina = signal<Pagina<ProductoResumen> | null>(null);
  protected readonly cargando = signal(false);

  // filtros
  protected texto = '';
  protected idCategoria: number | null = null;
  protected idSubcategoria: number | null = null;
  protected idMarca: number | null = null;
  protected activo: boolean | null = true;
  private readonly busqueda = new Subject<string>();

  constructor() {
    inject(CategoriaApi).listar().subscribe((l) => this.categorias.set(l));
    inject(MarcaApi).listar().subscribe((l) => this.marcas.set(l));
    // Espera 400 ms desde la última tecla para no consultar al backend en cada letra
    this.busqueda
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(() => this.buscar(0));
    this.buscar(0);
  }

  protected escribir(valor: string): void {
    this.texto = valor;
    this.busqueda.next(valor.trim());
  }

  protected cambiarCategoria(): void {
    this.idSubcategoria = null;
    this.subcategorias.set([]);
    if (this.idCategoria) {
      this.subcategoriaApi.listar(this.idCategoria).subscribe((l) => this.subcategorias.set(l));
    }
    this.buscar(0);
  }

  protected buscar(numero: number): void {
    this.cargando.set(true);
    this.productoApi
      .buscar({
        texto: this.texto.trim(),
        idCategoria: this.idCategoria,
        idSubcategoria: this.idSubcategoria,
        idMarca: this.idMarca,
        activo: this.activo,
        page: numero,
        size: 15,
      })
      .subscribe({
        next: (p) => {
          this.pagina.set(p);
          this.cargando.set(false);
        },
        error: (err) => {
          this.notificador.error(mensajeError(err));
          this.cargando.set(false);
        },
      });
  }

  protected async eliminar(p: ProductoResumen): Promise<void> {
    const ok = await this.dialogo.confirmar('Eliminar producto',
      `¿Eliminar ${p.sku} - ${p.nombre}? Si ya tiene stock o movimientos no se podrá eliminar: desactívelo.`);
    if (!ok) {
      return;
    }
    this.productoApi.eliminar(p.idProducto).subscribe({
      next: () => {
        this.notificador.exito('Producto eliminado');
        this.buscar(this.pagina()?.pagina ?? 0);
      },
      error: (err) => this.notificador.error(mensajeError(err)),
    });
  }
}
