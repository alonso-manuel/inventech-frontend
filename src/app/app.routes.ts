import { Routes } from '@angular/router';
import { Rol } from './models/auth';
import { authGuard, invitadoGuard } from './security/auth-guard';
import { rolGuard } from './security/rol-guard';
import { Layout } from './layout/layout';
import { Login } from './pages/login/login';
import { Inicio } from './pages/inicio/inicio';
import { Pendiente } from './pages/pendiente/pendiente';
import { Usuarios } from './pages/usuarios/usuarios';
import { Auditoria } from './pages/auditoria/auditoria';
import { Categorias } from './pages/categorias/categorias';
import { Marcas } from './pages/marcas/marcas';
import { Caracteristicas } from './pages/caracteristicas/caracteristicas';
import { Almacenes } from './pages/almacenes/almacenes';
import { Proveedores } from './pages/proveedores/proveedores';
import { Productos } from './pages/productos/productos';
import { ProductoForm } from './pages/productos/producto-form';
import { ProductoDetalle } from './pages/productos/producto-detalle';

const GESTION: Rol[] = ['ADMIN', 'GERENTE'];

/** Ruta temporal hacia la página "en construcción" (se reemplaza en la fase 8). */
function pendiente(path: string, titulo: string, roles: Rol[] = []) {
  return { path, component: Pendiente, canActivate: [rolGuard], data: { titulo, roles } };
}

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [invitadoGuard], title: 'Iniciar sesión · Inventech' },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'inicio', component: Inicio, title: 'Inicio · Inventech' },
      // Catálogo
      { path: 'productos', component: Productos, title: 'Productos · Inventech' },
      { path: 'productos/nuevo', component: ProductoForm, canActivate: [rolGuard], data: { roles: GESTION }, title: 'Nuevo producto · Inventech' },
      { path: 'productos/:id/editar', component: ProductoForm, canActivate: [rolGuard], data: { roles: GESTION }, title: 'Editar producto · Inventech' },
      { path: 'productos/:id', component: ProductoDetalle, title: 'Producto · Inventech' },
      { path: 'categorias', component: Categorias, canActivate: [rolGuard], data: { roles: GESTION }, title: 'Categorías · Inventech' },
      { path: 'marcas', component: Marcas, canActivate: [rolGuard], data: { roles: GESTION }, title: 'Marcas · Inventech' },
      { path: 'caracteristicas', component: Caracteristicas, canActivate: [rolGuard], data: { roles: GESTION }, title: 'Características · Inventech' },
      // Almacenes y proveedores
      { path: 'almacenes', component: Almacenes, canActivate: [rolGuard], data: { roles: GESTION }, title: 'Almacenes · Inventech' },
      { path: 'proveedores', component: Proveedores, title: 'Proveedores · Inventech' },
      // Administración
      { path: 'usuarios', component: Usuarios, canActivate: [rolGuard], data: { roles: ['ADMIN'] }, title: 'Usuarios · Inventech' },
      { path: 'auditoria', component: Auditoria, canActivate: [rolGuard], data: { roles: ['ADMIN', 'AUDITOR'] }, title: 'Auditoría · Inventech' },
      // Fase 8
      pendiente('inventario', 'Stock'),
      pendiente('unidades', 'Unidades'),
      pendiente('kardex', 'Kardex'),
      pendiente('compras', 'Compras'),
      pendiente('salidas', 'Salidas'),
      pendiente('devoluciones', 'Devoluciones'),
      pendiente('traslados', 'Traslados'),
      pendiente('ajustes', 'Ajustes', GESTION),
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
