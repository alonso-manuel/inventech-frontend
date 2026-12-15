# Inventech · Frontend

Interfaz web de **Inventech**, sistema de gestión de inventario para pymes que venden productos de tecnología.
Aplicación **Angular** que consume la API REST del repositorio `inventech-backend`.

Proyecto del curso **Desarrollo de Aplicaciones Web I** (Cibertec).

## Tecnologías

| Componente | Versión |
|---|---|
| Angular | 22 (componentes standalone, signals, control flow `@if` / `@for`) |
| TypeScript | 6 |
| Bootstrap | 5.3.3 (CSS por CDN), personalizado con los tokens de Inventech |
| Iconos | Lucide mediante `@lucide/angular` |
| Tipografías | Inter y JetBrains Mono, servidas localmente mediante Fontsource |
| Formularios | Reactive Forms y Template-driven (`ngModel`) |
| HTTP | `HttpClient` con `fetch` e interceptor JWT |
| Pruebas | Vitest |

## Requisitos

- **Node.js 24 LTS** y npm.
- El **backend en ejecución** en `http://localhost:8080` (ver el README de `inventech-backend`).

## Instalación y ejecución

```bash
git clone https://github.com/alonso-manuel/inventech-frontend.git
cd inventech-frontend
npm install
npm start
```

Abrir http://localhost:4200 e iniciar sesión con un usuario de prueba (contraseña `Inventech2026*`):

| Correo | Rol | Ve en el menú |
|---|---|---|
| admin@inventech.pe | ADMIN | Todo, incluidos Usuarios y Auditoría |
| gerente@inventech.pe | GERENTE | Catálogo, almacenes, operaciones, ajustes y anulaciones |
| almacen@inventech.pe | ALMACENERO | Consultas y registro de compras, salidas, devoluciones y traslados |
| auditor@inventech.pe | AUDITOR | Solo consultas, kardex y auditoría |

La URL del backend se configura en `src/app/core/api.config.ts`.

## Funcionalidades

- **Inicio de sesión con JWT:** el token se guarda en `localStorage` (la sesión sigue al recargar) y un interceptor lo envía en cada petición.
  Si vence (401), la sesión se cierra y se vuelve al login.
- **Menú y rutas según el rol** (`rolGuard`), con las mismas reglas que el backend.
- **Dashboard:** valor del inventario, stock bajo, compras y salidas del mes, valor por almacén y últimos movimientos.
- **Catálogo:** productos con búsqueda paginada y ficha técnica dinámica según la plantilla de la subcategoría;
  categorías y subcategorías, marcas y características.
- **Almacenes y proveedores.**
- **Compras** con captura de números de serie; **salidas** y **traslados** con selección de unidades;
  **devoluciones** desde el detalle de la salida; **ajustes** de inventario; anulación de compras y salidas.
- **Stock, unidades por número de serie y kardex** con filtros.
- **Usuarios** y **auditoría** (administración).

## Servicios que consumen la API

Cada servicio `XxxApi` de `src/app/services` consume su recurso del backend:

| Servicio | Recurso | Métodos |
|---|---|---|
| `AuthApi` | `/api/auth` | POST login, GET perfil |
| `UsuarioApi` | `/api/usuarios`, `/api/roles` | GET, POST, PUT, DELETE |
| `AuditoriaApi` | `/api/auditoria` | GET |
| `CategoriaApi` | `/api/categorias` | GET, POST, PUT, DELETE |
| `SubcategoriaApi` | `/api/subcategorias` | GET, POST, PUT, DELETE |
| `MarcaApi` | `/api/marcas` | GET, POST, PUT, DELETE |
| `CaracteristicaApi` | `/api/caracteristicas` | GET, POST, PUT, DELETE |
| `ProductoApi` | `/api/productos` | GET, POST, PUT, DELETE |
| `AlmacenApi` | `/api/almacenes` | GET, POST, PUT, DELETE |
| `ProveedorApi` | `/api/proveedores`, `/api/tipos-comprobante` | GET, POST, PUT, DELETE |
| `InventarioApi` | `/api/inventario`, `/api/unidades` | GET |
| `CompraApi` | `/api/compras` | GET, POST, PUT (anular) |
| `SalidaApi` | `/api/salidas` | GET, POST, PUT (anular) |
| `DevolucionApi` | `/api/devoluciones` | GET, POST |
| `TrasladoApi` | `/api/traslados` | GET, POST |
| `KardexApi` | `/api/kardex`, `/api/ajustes`, `/api/dashboard` | GET, POST |

## Estructura

```
src/app
├── core/        URL de la API
├── layout/      Barra de navegación y menú por rol
├── models/      Interfaces TypeScript de los DTO del backend
├── pages/       Pantallas (una carpeta por módulo)
├── security/    Sesión, interceptor JWT y guards
├── services/    Servicios XxxApi que consumen la API REST
└── shared/      Componentes comunes: modal, paginador, avisos, buscador de productos, selector de unidades
```

Convención de nombres: archivos sin sufijo (`producto-api.ts` → `ProductoApi`, `productos.ts` → `Productos`).
Las páginas se cargan bajo demanda (`loadComponent`).

La identidad visual se define en `src/styles/_design-tokens.css`, importado desde `src/styles.css`.
Este último contiene los estilos globales y la personalización de Bootstrap. Los estilos específicos
del layout, login e inicio están junto a sus respectivos componentes.

## Comandos

| Comando | Uso |
|---|---|
| `npm start` | Servidor de desarrollo en http://localhost:4200 |
| `npm run build` | Compilación de producción en `dist/` |
| `npm test` | Pruebas unitarias |

## Flujo de trabajo con Git

`master` (entregas) ← `develop` (integración) ← `feature/...` (una rama por tarea, integrada mediante Pull Request).
