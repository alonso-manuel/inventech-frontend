import { Rol } from '../models/auth';

export interface OpcionMenu {
  etiqueta: string;
  icono: string;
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
      { etiqueta: 'Productos', icono: 'bi-laptop', ruta: '/productos', roles: [] },
      { etiqueta: 'Categorías', icono: 'bi-diagram-3', ruta: '/categorias', roles: GESTION },
      { etiqueta: 'Marcas', icono: 'bi-tag', ruta: '/marcas', roles: GESTION },
      { etiqueta: 'Características', icono: 'bi-list-check', ruta: '/caracteristicas', roles: GESTION },
    ],
  },
  {
    titulo: 'Inventario',
    opciones: [
      { etiqueta: 'Stock', icono: 'bi-boxes', ruta: '/inventario', roles: [] },
      { etiqueta: 'Unidades', icono: 'bi-upc-scan', ruta: '/unidades', roles: [] },
      { etiqueta: 'Kardex', icono: 'bi-journal-text', ruta: '/kardex', roles: [] },
      { etiqueta: 'Almacenes', icono: 'bi-building', ruta: '/almacenes', roles: GESTION },
    ],
  },
  {
    titulo: 'Operaciones',
    opciones: [
      { etiqueta: 'Compras', icono: 'bi-cart-plus', ruta: '/compras', roles: [] },
      { etiqueta: 'Salidas', icono: 'bi-box-arrow-right', ruta: '/salidas', roles: [] },
      { etiqueta: 'Devoluciones', icono: 'bi-arrow-counterclockwise', ruta: '/devoluciones', roles: [] },
      { etiqueta: 'Traslados', icono: 'bi-arrow-left-right', ruta: '/traslados', roles: [] },
      { etiqueta: 'Ajustes', icono: 'bi-sliders', ruta: '/ajustes', roles: GESTION },
      { etiqueta: 'Proveedores', icono: 'bi-truck', ruta: '/proveedores', roles: [] },
    ],
  },
  {
    titulo: 'Administración',
    opciones: [
      { etiqueta: 'Usuarios', icono: 'bi-people', ruta: '/usuarios', roles: ['ADMIN'] },
      { etiqueta: 'Auditoría', icono: 'bi-shield-check', ruta: '/auditoria', roles: ['ADMIN', 'AUDITOR'] },
    ],
  },
];

/** Roles que pueden registrar compras, salidas, devoluciones y traslados. */
export const ROLES_OPERACION = OPERACION;
export const ROLES_GESTION = GESTION;
