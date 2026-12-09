export interface UnidadSerie {
  idUnidad: number;
  idProducto: number;
  sku: string;
  producto: string;
  numeroSerie: string;
  idAlmacen: number;
  almacen: string;
  estado: 'DISPONIBLE' | 'VENDIDO' | 'EN_GARANTIA' | 'DEFECTUOSO' | 'BAJA';
  fechaIngreso: string;
  idCompra: number | null;
}

export interface StockBajo {
  idProducto: number;
  sku: string;
  producto: string;
  stockMinimo: number;
  stockTotal: number;
}

// ---------------------------------------------------------------- compras
export interface DetalleCompraRequest {
  idProducto: number;
  cantidad: number;
  costoUnitario: number;
  series: string[];
}

export interface CompraRequest {
  idProveedor: number;
  idTipoComprobante: number;
  numeroComprobante: string;
  fechaCompra: string;
  moneda: 'PEN' | 'USD';
  tipoCambio: number | null;
  idAlmacen: number;
  observacion: string | null;
  detalles: DetalleCompraRequest[];
}

export interface CompraResumen {
  idCompra: number;
  fechaCompra: string;
  rucProveedor: string;
  proveedor: string;
  tipoComprobante: string;
  numeroComprobante: string;
  moneda: string;
  total: number;
  almacen: string;
  estado: 'REGISTRADA' | 'ANULADA';
  usuario: string;
}

export interface DetalleCompra {
  idDetalleCompra: number;
  idProducto: number;
  sku: string;
  producto: string;
  cantidad: number;
  costoUnitario: number;
  subtotal: number;
  series: string[];
}

export interface Compra {
  idCompra: number;
  idProveedor: number;
  rucProveedor: string;
  proveedor: string;
  idTipoComprobante: number;
  tipoComprobante: string;
  numeroComprobante: string;
  fechaCompra: string;
  moneda: string;
  tipoCambio: number | null;
  idAlmacen: number;
  almacen: string;
  estado: 'REGISTRADA' | 'ANULADA';
  observacion: string | null;
  usuario: string;
  fechaRegistro: string;
  total: number;
  detalles: DetalleCompra[];
}

// ---------------------------------------------------------------- salidas y traslados
export interface LineaMovimientoRequest {
  idProducto: number;
  cantidad: number;
  idsUnidades: number[];
}

export interface SalidaRequest {
  tipo: 'VENTA' | 'DESPACHO' | 'ARMADO';
  idAlmacen: number;
  documentoReferencia: string | null;
  destinatario: string | null;
  observacion: string | null;
  detalles: LineaMovimientoRequest[];
}

export interface SalidaResumen {
  idSalida: number;
  fechaSalida: string;
  tipo: string;
  almacen: string;
  documentoReferencia: string | null;
  destinatario: string | null;
  totalUnidades: number;
  estado: 'REGISTRADA' | 'ANULADA';
  usuario: string;
}

export interface DetalleSalida {
  idDetalleSalida: number;
  idProducto: number;
  sku: string;
  producto: string;
  idUnidad: number | null;
  numeroSerie: string | null;
  cantidad: number;
  cantidadDevuelta: number;
}

export interface Salida {
  idSalida: number;
  tipo: string;
  idAlmacen: number;
  almacen: string;
  documentoReferencia: string | null;
  destinatario: string | null;
  fechaSalida: string;
  estado: 'REGISTRADA' | 'ANULADA';
  observacion: string | null;
  usuario: string;
  detalles: DetalleSalida[];
}

export interface DevolucionRequest {
  idDetalleSalida: number;
  cantidad: number;
  motivo: string;
  destino: 'REINGRESO' | 'BAJA';
  idAlmacen: number;
}

export interface Devolucion {
  idDevolucion: number;
  idSalida: number;
  idDetalleSalida: number;
  sku: string;
  producto: string;
  numeroSerie: string | null;
  cantidad: number;
  motivo: string;
  destino: 'REINGRESO' | 'BAJA';
  almacen: string;
  fecha: string;
  usuario: string;
}

export interface TrasladoRequest {
  idAlmacenOrigen: number;
  idAlmacenDestino: number;
  observacion: string | null;
  detalles: LineaMovimientoRequest[];
}

export interface TrasladoResumen {
  idTraslado: number;
  fecha: string;
  almacenOrigen: string;
  almacenDestino: string;
  totalUnidades: number;
  usuario: string;
}

export interface DetalleTraslado {
  idDetalleTraslado: number;
  idProducto: number;
  sku: string;
  producto: string;
  idUnidad: number | null;
  numeroSerie: string | null;
  cantidad: number;
}

export interface Traslado {
  idTraslado: number;
  idAlmacenOrigen: number;
  almacenOrigen: string;
  idAlmacenDestino: number;
  almacenDestino: string;
  fecha: string;
  observacion: string | null;
  usuario: string;
  detalles: DetalleTraslado[];
}

// ---------------------------------------------------------------- kardex, ajustes y dashboard
export type TipoMovimiento =
  | 'ENTRADA_COMPRA'
  | 'SALIDA'
  | 'DEVOLUCION'
  | 'TRASLADO_SALIDA'
  | 'TRASLADO_ENTRADA'
  | 'AJUSTE_POSITIVO'
  | 'AJUSTE_NEGATIVO';

export interface Movimiento {
  idMovimiento: number;
  fecha: string;
  idProducto: number;
  sku: string;
  producto: string;
  idAlmacen: number;
  almacen: string;
  tipo: TipoMovimiento;
  cantidad: number;
  stockAnterior: number;
  stockResultante: number;
  costoUnitario: number | null;
  motivo: string | null;
  documento: string;
  numeroSerie: string | null;
  usuario: string;
}

export interface AjusteRequest {
  idProducto: number;
  idAlmacen: number;
  tipo: 'POSITIVO' | 'NEGATIVO';
  cantidad: number;
  motivo: string;
  series: string[] | null;
  idsUnidades: number[] | null;
}

export interface ValorAlmacen {
  idAlmacen: number;
  almacen: string;
  unidades: number;
  valorPen: number;
}

export interface Dashboard {
  productosActivos: number;
  almacenesActivos: number;
  unidadesEnStock: number;
  valorInventarioPen: number;
  productosStockBajo: number;
  comprasDelMes: number;
  montoComprasDelMesPen: number;
  salidasDelMes: number;
  valorPorAlmacen: ValorAlmacen[];
  ultimosMovimientos: Movimiento[];
}

/** Textos y colores de los tipos de movimiento para el kardex. */
export const TIPOS_MOVIMIENTO: Record<TipoMovimiento, { texto: string; entrada: boolean }> = {
  ENTRADA_COMPRA: { texto: 'Compra', entrada: true },
  SALIDA: { texto: 'Salida', entrada: false },
  DEVOLUCION: { texto: 'Devolución', entrada: true },
  TRASLADO_SALIDA: { texto: 'Traslado (sale)', entrada: false },
  TRASLADO_ENTRADA: { texto: 'Traslado (entra)', entrada: true },
  AJUSTE_POSITIVO: { texto: 'Ajuste +', entrada: true },
  AJUSTE_NEGATIVO: { texto: 'Ajuste −', entrada: false },
};
