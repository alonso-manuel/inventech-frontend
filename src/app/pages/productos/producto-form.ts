import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Caracteristica, Categoria, Marca, Producto, Subcategoria } from '../../models/catalogo';
import { CategoriaApi } from '../../services/categoria-api';
import { MarcaApi } from '../../services/marca-api';
import { ProductoApi } from '../../services/producto-api';
import { SubcategoriaApi } from '../../services/subcategoria-api';
import { mensajeError } from '../../shared/mensaje-error';
import { Notificador } from '../../shared/notificador';

/**
 * Formulario de producto (crear y editar). La ficha técnica es dinámica:
 * al elegir la subcategoría se cargan los campos de su plantilla de características.
 */
@Component({
  selector: 'app-producto-form',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon],
  templateUrl: './producto-form.html',
})
export class ProductoForm implements OnInit {
  /** Viene de la ruta /productos/:id/editar (withComponentInputBinding). Sin id = nuevo. */
  readonly id = input(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });

  private readonly fb = inject(FormBuilder);
  private readonly productoApi = inject(ProductoApi);
  private readonly subcategoriaApi = inject(SubcategoriaApi);
  private readonly notificador = inject(Notificador);
  private readonly router = inject(Router);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly subcategorias = signal<Subcategoria[]>([]);
  protected readonly marcas = signal<Marca[]>([]);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected idCategoria: number | null = null;

  protected readonly form = this.fb.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(20)]],
    nombre: ['', [Validators.required, Validators.maxLength(200)]],
    descripcion: [''],
    idSubcategoria: [0, [Validators.min(1)]],
    idMarca: [0, [Validators.min(1)]],
    modelo: ['', [Validators.maxLength(80)]],
    numeroParte: ['', [Validators.maxLength(50)]],
    upc: ['', [Validators.maxLength(13)]],
    garantiaMeses: [12, [Validators.required, Validators.min(0)]],
    precioReferenciaUsd: [null as number | null, [Validators.min(0)]],
    stockMinimo: [0, [Validators.required, Validators.min(0)]],
    controlaSerie: [true],
    activo: [true],
    ficha: this.fb.array<ReturnType<ProductoForm['campoFicha']>>([]),
  });

  constructor() {
    inject(CategoriaApi).listar().subscribe((l) => this.categorias.set(l));
    inject(MarcaApi).listar().subscribe((l) => this.marcas.set(l.filter((m) => m.activo)));
  }

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.productoApi.obtener(id).subscribe({
        next: (p) => this.cargarProducto(p),
        error: (err) => this.error.set(mensajeError(err)),
      });
    }
  }

  protected get ficha(): FormArray {
    return this.form.controls.ficha;
  }

  protected cambiarCategoria(idCategoria: number | null): void {
    this.idCategoria = idCategoria;
    this.subcategorias.set([]);
    this.form.controls.idSubcategoria.setValue(0);
    this.ficha.clear();
    if (idCategoria) {
      this.subcategoriaApi.listar(idCategoria).subscribe((l) => this.subcategorias.set(l));
    }
  }

  /** Al elegir la subcategoría se arma la ficha técnica con su plantilla (conserva los valores ya escritos). */
  protected cambiarSubcategoria(idSubcategoria: number, valores: Record<number, string> = {}): void {
    const actuales: Record<number, string> = { ...valores };
    for (const c of this.ficha.getRawValue() as { idCaracteristica: number; valor: string }[]) {
      actuales[c.idCaracteristica] ??= c.valor;
    }
    this.ficha.clear();
    if (!idSubcategoria) {
      return;
    }
    this.subcategoriaApi.obtener(idSubcategoria).subscribe((s) => {
      for (const c of s.caracteristicas ?? []) {
        this.ficha.push(this.campoFicha(c, actuales[c.idCaracteristica] ?? ''));
      }
    });
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revise los campos marcados.');
      return;
    }
    const v = this.form.getRawValue();
    const datos = {
      sku: v.sku,
      nombre: v.nombre,
      descripcion: v.descripcion || null,
      idSubcategoria: v.idSubcategoria,
      idMarca: v.idMarca,
      modelo: v.modelo || null,
      numeroParte: v.numeroParte || null,
      upc: v.upc || null,
      garantiaMeses: v.garantiaMeses,
      precioReferenciaUsd: v.precioReferenciaUsd,
      stockMinimo: v.stockMinimo,
      controlaSerie: v.controlaSerie,
      activo: v.activo,
      // solo se envían las características con valor
      caracteristicas: v.ficha
        .filter((c) => c.valor.trim() !== '')
        .map((c) => ({ idCaracteristica: c.idCaracteristica, valor: c.valor.trim() })),
    };
    const id = this.id();
    this.guardando.set(true);
    this.error.set(null);
    (id ? this.productoApi.actualizar(id, datos) : this.productoApi.crear(datos)).subscribe({
      next: (p) => {
        this.notificador.exito(id ? 'Producto actualizado' : 'Producto creado');
        this.router.navigate(['/productos', p.idProducto]);
      },
      error: (err) => {
        this.error.set(mensajeError(err));
        this.guardando.set(false);
      },
    });
  }

  protected invalido(campo: string): boolean {
    const c = this.form.get(campo);
    return !!c && c.invalid && c.touched;
  }

  private campoFicha(c: Caracteristica, valor: string) {
    return this.fb.nonNullable.group({
      idCaracteristica: [c.idCaracteristica],
      nombre: [c.nombre],
      valor: [valor, [Validators.maxLength(150)]],
    });
  }

  private cargarProducto(p: Producto): void {
    this.idCategoria = p.idCategoria;
    this.subcategoriaApi.listar(p.idCategoria).subscribe((l) => this.subcategorias.set(l));
    this.form.patchValue({
      sku: p.sku,
      nombre: p.nombre,
      descripcion: p.descripcion ?? '',
      idSubcategoria: p.idSubcategoria,
      idMarca: p.idMarca,
      modelo: p.modelo ?? '',
      numeroParte: p.numeroParte ?? '',
      upc: p.upc ?? '',
      garantiaMeses: p.garantiaMeses,
      precioReferenciaUsd: p.precioReferenciaUsd,
      stockMinimo: p.stockMinimo,
      controlaSerie: p.controlaSerie,
      activo: p.activo,
    });
    const valores: Record<number, string> = {};
    p.caracteristicas.forEach((c) => (valores[c.idCaracteristica] = c.valor));
    this.cambiarSubcategoria(p.idSubcategoria, valores);
  }
}
