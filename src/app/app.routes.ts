import { Routes } from '@angular/router';
import { Rol } from './models/auth';
import { authGuard, invitadoGuard } from './security/auth-guard';
import { rolGuard } from './security/rol-guard';
import { Layout } from './layout/layout';
import { Login } from './pages/login/login';
import { Inicio } from './pages/inicio/inicio';
import { Pendiente } from './pages/pendiente/pendiente';

const GESTION: Rol[] = ['ADMIN', 'GERENTE'];

/** Ruta temporal hacia la página "en construcción" (se reemplaza en las fases 7 y 8). */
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
      pendiente('productos', 'Productos'),
      pendiente('categorias', 'Categorías', GESTION),
      pendiente('marcas', 'Marcas', GESTION),
      pendiente('caracteristicas', 'Características', GESTION),
      pendiente('inventario', 'Stock'),
      pendiente('unidades', 'Unidades'),
      pendiente('kardex', 'Kardex'),
      pendiente('almacenes', 'Almacenes', GESTION),
      pendiente('compras', 'Compras'),
      pendiente('salidas', 'Salidas'),
      pendiente('devoluciones', 'Devoluciones'),
      pendiente('traslados', 'Traslados'),
      pendiente('ajustes', 'Ajustes', GESTION),
      pendiente('proveedores', 'Proveedores'),
      pendiente('usuarios', 'Usuarios', ['ADMIN']),
      pendiente('auditoria', 'Auditoría', ['ADMIN', 'AUDITOR']),
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
    ],
  },
  { path: '**', redirectTo: 'inicio' },
];
