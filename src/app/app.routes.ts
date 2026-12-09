import { Routes } from '@angular/router';
import { Rol } from './models/auth';
import { authGuard, invitadoGuard } from './security/auth-guard';
import { rolGuard } from './security/rol-guard';
import { Layout } from './layout/layout';
import { Login } from './pages/login/login';

const GESTION: Rol[] = ['ADMIN', 'GERENTE'];

const OPERACION: Rol[] = ['ADMIN', 'GERENTE', 'ALMACENERO'];

/** Las páginas se cargan bajo demanda (lazy loading): el navegador descarga cada una al entrar por primera vez. */
export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [invitadoGuard], title: 'Iniciar sesión · Inventech' },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'inicio', loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio), title: 'Inicio · Inventech' },
      // Catálogo
      { path: 'productos', loadComponent: () => import('./pages/productos/productos').then((m) => m.Productos), title: 'Productos · Inventech' },
      { path: 'productos/nuevo', loadComponent: () => import('./pages/productos/producto-form').then((m) => m.ProductoForm), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Nuevo producto · Inventech' },
      { path: 'productos/:id/editar', loadComponent: () => import('./pages/productos/producto-form').then((m) => m.ProductoForm), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Editar producto · Inventech' },
      { path: 'productos/:id', loadComponent: () => import('./pages/productos/producto-detalle').then((m) => m.ProductoDetalle), title: 'Producto · Inventech' },
      { path: 'categorias', loadComponent: () => import('./pages/categorias/categorias').then((m) => m.Categorias), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Categorías · Inventech' },
      { path: 'marcas', loadComponent: () => import('./pages/marcas/marcas').then((m) => m.Marcas), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Marcas · Inventech' },
      { path: 'caracteristicas', loadComponent: () => import('./pages/caracteristicas/caracteristicas').then((m) => m.Caracteristicas), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Características · Inventech' },
      // Almacenes y proveedores
      { path: 'almacenes', loadComponent: () => import('./pages/almacenes/almacenes').then((m) => m.Almacenes), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Almacenes · Inventech' },
      { path: 'proveedores', loadComponent: () => import('./pages/proveedores/proveedores').then((m) => m.Proveedores), title: 'Proveedores · Inventech' },
      // Administración
      { path: 'usuarios', loadComponent: () => import('./pages/usuarios/usuarios').then((m) => m.Usuarios), canActivate: [rolGuard], data: { roles: ['ADMIN'] }, title: 'Usuarios · Inventech' },
      { path: 'auditoria', loadComponent: () => import('./pages/auditoria/auditoria').then((m) => m.Auditoria), canActivate: [rolGuard], data: { roles: ['ADMIN', 'AUDITOR'] }, title: 'Auditoría · Inventech' },
      // Inventario
      { path: 'inventario', loadComponent: () => import('./pages/inventario/inventario').then((m) => m.Inventario), title: 'Stock · Inventech' },
      { path: 'unidades', loadComponent: () => import('./pages/unidades/unidades').then((m) => m.Unidades), title: 'Unidades · Inventech' },
      { path: 'kardex', loadComponent: () => import('./pages/kardex/kardex').then((m) => m.Kardex), title: 'Kardex · Inventech' },
      { path: 'ajustes', loadComponent: () => import('./pages/ajustes/ajustes').then((m) => m.Ajustes), canActivate: [rolGuard], data: { roles: GESTION }, title: 'Ajustes · Inventech' },
      // Operaciones
      { path: 'compras', loadComponent: () => import('./pages/compras/compras').then((m) => m.Compras), title: 'Compras · Inventech' },
      { path: 'compras/nueva', loadComponent: () => import('./pages/compras/compra-form').then((m) => m.CompraForm), canActivate: [rolGuard], data: { roles: OPERACION }, title: 'Registrar compra · Inventech' },
      { path: 'compras/:id', loadComponent: () => import('./pages/compras/compra-detalle').then((m) => m.CompraDetalle), title: 'Compra · Inventech' },
      { path: 'salidas', loadComponent: () => import('./pages/salidas/salidas').then((m) => m.Salidas), title: 'Salidas · Inventech' },
      { path: 'salidas/nueva', loadComponent: () => import('./pages/salidas/salida-form').then((m) => m.SalidaForm), canActivate: [rolGuard], data: { roles: OPERACION }, title: 'Registrar salida · Inventech' },
      { path: 'salidas/:id', loadComponent: () => import('./pages/salidas/salida-detalle').then((m) => m.SalidaDetalle), title: 'Salida · Inventech' },
      { path: 'devoluciones', loadComponent: () => import('./pages/devoluciones/devoluciones').then((m) => m.Devoluciones), title: 'Devoluciones · Inventech' },
      { path: 'traslados', loadComponent: () => import('./pages/traslados/traslados').then((m) => m.Traslados), title: 'Traslados · Inventech' },
      { path: 'traslados/nuevo', loadComponent: () => import('./pages/traslados/traslado-form').then((m) => m.TrasladoForm), canActivate: [rolGuard], data: { roles: OPERACION }, title: 'Registrar traslado · Inventech' },
      { path: 'traslados/:id', loadComponent: () => import('./pages/traslados/traslado-detalle').then((m) => m.TrasladoDetalle), title: 'Traslado · Inventech' },
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
