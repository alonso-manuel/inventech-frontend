export interface Categoria {
  idCategoria: number;
  nombre: string;
  activo: boolean;
}

export interface CategoriaRequest {
  nombre: string;
  activo: boolean;
}

export interface Marca {
  idMarca: number;
  nombre: string;
  activo: boolean;
}

export interface MarcaRequest {
  nombre: string;
  activo: boolean;
}

export interface Caracteristica {
  idCaracteristica: number;
  nombre: string;
  esFiltro: boolean;
}

export interface CaracteristicaRequest {
  nombre: string;
  esFiltro: boolean;
}

export interface Subcategoria {
  idSubcategoria: number;
  idCategoria: number;
  categoria: string;
  nombre: string;
  activo: boolean;
  /** Solo viene en el detalle (plantilla de ficha técnica). */
  caracteristicas: Caracteristica[] | null;
}

export interface SubcategoriaRequest {
  idCategoria: number;
  nombre: string;
  activo: boolean;
  idsCaracteristicas: number[];
}

export interface ValorCaracteristica {
  idCaracteristica: number;
  caracteristica: string;
  valor: string;
}

export interface ProductoResumen {
  idProducto: number;
  sku: string;
  nombre: string;
  categoria: string;
  subcategoria: string;
  marca: string;
  modelo: string | null;
  precioReferenciaUsd: number | null;
  stockMinimo: number;
  activo: boolean;
}

export interface Producto {
  idProducto: number;
  sku: string;
  nombre: string;
  descripcion: string | null;
  idCategoria: number;
  categoria: string;
  idSubcategoria: number;
  subcategoria: string;
  idMarca: number;
  marca: string;
  modelo: string | null;
  numeroParte: string | null;
  upc: string | null;
  garantiaMeses: number;
  precioReferenciaUsd: number | null;
  stockMinimo: number;
  controlaSerie: boolean;
  activo: boolean;
  fechaCreacion: string;
  caracteristicas: ValorCaracteristica[];
}

export interface ProductoRequest {
  sku: string;
  nombre: string;
  descripcion: string | null;
  idSubcategoria: number;
  idMarca: number;
  modelo: string | null;
  numeroParte: string | null;
  upc: string | null;
  garantiaMeses: number;
  precioReferenciaUsd: number | null;
  stockMinimo: number;
  controlaSerie: boolean;
  activo: boolean;
  caracteristicas: { idCaracteristica: number; valor: string }[];
}

export interface FiltroProductos {
  texto?: string | null;
  idCategoria?: number | null;
  idSubcategoria?: number | null;
  idMarca?: number | null;
  activo?: boolean | null;
  page?: number;
  size?: number;
}
