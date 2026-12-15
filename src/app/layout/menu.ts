import type * as iconos from '../shared/iconos';
import { Rol } from '../models/auth';

export interface OpcionMenu {
  etiqueta: string;
  icono: keyof typeof iconos;
  ruta: string;
  /** Roles que ven la opción. Vacío = todos los usuarios autenticados. */
  roles: Rol[];
}

export interface GrupoMenu {
  titulo: string;
  opciones: OpcionMenu[];
}

const GESTION: Rol[] = ['ADMIN', 'GERENTE'];
const OPERACION: Rol[] = ['ADMIN', 'GERENTE', 'ALMACENERO'];

/** Menú de la aplicación. Cada opción se muestra solo a los roles indicados (igual que en el backend). */
export const MENU: GrupoMenu[] = [
  {
    titulo: 'Catálogo',
    opciones: [
      { etiqueta: 'Productos', icono: 'Laptop', ruta: '/productos', roles: [] },
      { etiqueta: 'Categorías', icono: 'Network', ruta: '/categorias', roles: GESTION },
      { etiqueta: 'Marcas', icono: 'Tag', ruta: '/marcas', roles: GESTION },
      { etiqueta: 'Características', icono: 'ListChecks', ruta: '/caracteristicas', roles: GESTION },
    ],
  },
  {
    titulo: 'Inventario',
    opciones: [
      { etiqueta: 'Stock', icono: 'Package', ruta: '/inventario', roles: [] },
      { etiqueta: 'Unidades', icono: 'ScanBarcode', ruta: '/unidades', roles: [] },
      { etiqueta: 'Kardex', icono: 'ChartColumn', ruta: '/kardex', roles: [] },
      { etiqueta: 'Almacenes', icono: 'Warehouse', ruta: '/almacenes', roles: GESTION },
    ],
  },
  {
    titulo: 'Operaciones',
    opciones: [
      { etiqueta: 'Compras', icono: 'ShoppingCart', ruta: '/compras', roles: [] },
      { etiqueta: 'Salidas', icono: 'Receipt', ruta: '/salidas', roles: [] },
      { etiqueta: 'Devoluciones', icono: 'Undo2', ruta: '/devoluciones', roles: [] },
      { etiqueta: 'Traslados', icono: 'ArrowRightLeft', ruta: '/traslados', roles: [] },
      { etiqueta: 'Ajustes', icono: 'SlidersHorizontal', ruta: '/ajustes', roles: GESTION },
      { etiqueta: 'Proveedores', icono: 'Truck', ruta: '/proveedores', roles: [] },
    ],
  },
  {
    titulo: 'Administración',
    opciones: [
      { etiqueta: 'Usuarios', icono: 'Users', ruta: '/usuarios', roles: ['ADMIN'] },
      { etiqueta: 'Auditoría', icono: 'ShieldCheck', ruta: '/auditoria', roles: ['ADMIN', 'AUDITOR'] },
    ],
  },
];

/** Roles que pueden registrar compras, salidas, devoluciones y traslados. */
export const ROLES_OPERACION = OPERACION;
export const ROLES_GESTION = GESTION;
