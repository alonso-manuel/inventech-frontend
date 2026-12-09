export interface Almacen {
  idAlmacen: number;
  nombre: string;
  direccion: string | null;
  activo: boolean;
}

export interface AlmacenRequest {
  nombre: string;
  direccion: string | null;
  activo: boolean;
}

export interface Proveedor {
  idProveedor: number;
  ruc: string;
  razonSocial: string;
  nombreComercial: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  activo: boolean;
}

export interface ProveedorRequest {
  ruc: string;
  razonSocial: string;
  nombreComercial: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  activo: boolean;
}

export interface TipoComprobante {
  idTipoComprobante: number;
  nombre: string;
}

export interface Inventario {
  idInventario: number;
  idProducto: number;
  sku: string;
  producto: string;
  idAlmacen: number;
  almacen: string;
  stock: number;
  stockMinimo: number;
  fechaActualizacion: string;
}
