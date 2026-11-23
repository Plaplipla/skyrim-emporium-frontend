# Skyrim Emporium React

Proyecto de Fullstack II EA2, un e-commerce temático de Skyrim desarrollado con React y Vite.

Realizado por:
- Arturo Ayala
- Valeria Rodríguez
- Cristóbal Zúñiga

## Descripción general

Skyrim Emporium es una tienda ficticia inspirada en el universo de The Elder Scrolls V: Skyrim. La aplicación simula una experiencia de compra con catálogo de productos, carrito, autenticación por roles, flujo de checkout y un panel administrativo para gestionar usuarios, productos, órdenes y reportes.

El catálogo, la autenticación, los pedidos y la administración se integran con el backend Spring Boot. El carrito se conserva en `localStorage`; los precios, descuentos, permisos y stock se validan en el servidor.

## Funcionalidades principales

- Catálogo de productos por gremios y categorías
- Vista por gremio y productos destacados
- Carrito de compras con cantidades y total acumulado
- Registro e inicio de sesión de usuarios
- Roles: Cliente, Vendedor y Administrador
- Acceso restringido según el rol del usuario
- Checkout con validación de sesión
- Panel administrativo con gestión de:
  - productos
  - usuarios
  - categorías
  - órdenes
  - historial de compras
  - stock crítico
  - reportes
  - perfil de administrador
- Persistencia demo en localStorage para usuarios y cambios administrativos

## Cuentas de demostración

- Administrador: `vale.rodrigueza@duoc.cl` / `1234567`
- Vendedor: `vendedor@duoc.cl` / `123456`
- Cliente: `ejemplo@gmail.com` / `123456`

> Importante: estas credenciales son solo para la demostración. El access token vive en memoria y la sesión se restaura con una cookie `HttpOnly`.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación

```bash
npm install
```

## Ejecución local

```bash
npm run dev
```

Luego abre la URL indicada por Vite en tu navegador.

El backend debe estar iniciado en `http://localhost:8081`. Abre el frontend mediante `localhost` para coincidir con la configuración CORS.

## Scripts disponibles

```bash
npm run dev
npm run build
npm run preview
npm run test
npm run test:run
npm run test:coverage
npm run lint
```

## Estructura final del proyecto

```text
skyrim-emporium-react/
├── README.md
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── assets/
│       └── img/            --> Todas las imágenes del proyecto
│
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   ├── setupTests.js
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AdminRedirect.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── cart/
│   │   │   └── CartDrawer.jsx
│   │   ├── catalog/
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProductModal.jsx
│   │   └── layout/
│   │       ├── Footer.jsx
│   │       ├── Layout.jsx
│   │       └── Navbar.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   ├── data/
│   │   ├── datos-usuarios.js
│   │   ├── gremios.js
│   │   └── inventario.js
│   ├── pages/
│   │   ├── BlogsPage.jsx
│   │   ├── CarritoPage.jsx
│   │   ├── CheckoutPage.jsx
│   │   ├── ContactoPage.jsx
│   │   ├── GremioPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── NosotrosPage.jsx
│   │   ├── PagoErrorPage.jsx
│   │   ├── PagoExitosoPage.jsx
│   │   ├── RegistroPage.jsx
│   │   └── admin/
│   │       ├── AdminHomePage.jsx
│   │       ├── AdminLayout.jsx
│   │       ├── CategoriasAdminPage.jsx
│   │       ├── HistorialComprasAdminPage.jsx
│   │       ├── NuevaCategoriaPage.jsx
│   │       ├── NuevoProductoPage.jsx
│   │       ├── NuevoUsuarioPage.jsx
│   │       ├── OrdenDetalleAdminPage.jsx
│   │       ├── OrdenesAdminPage.jsx
│   │       ├── PerfilAdminPage.jsx
│   │       ├── ProductosAdminPage.jsx
│   │       ├── ReportesAdminPage.jsx
│   │       ├── StockCriticoAdminPage.jsx
│   │       ├── UsuarioDetalleAdminPage.jsx
│   │       ├── UsuariosAdminPage.jsx
│   │       ├── admin.css
│   │       └── ordenes.js
│   ├── tests/
│   │   ├── CartContext.test.jsx
│   │   ├── CheckoutPage.test.jsx
│   │   ├── ProductCard.test.jsx
│   │   └── utils.test.js
│   └── utils/
│       ├── imagenes.js
│       └── ofertas.js
└── coverage/
    └── ...
```

## Observaciones del proyecto

- El proyecto incluye la integración frontend con Axios, pero requiere el backend Spring Boot para operar con datos reales y autenticación JWT.
- Los datos se guardan en `localStorage` para simular sesiones y administración del sistema.
- El diseño visual está inspirado en el estilo de Skyrim y presenta una tienda temática con contenido narrativo, urbano y de fantasía.

## Pruebas y cobertura

La batería usa Vitest, Testing Library y mocks de Vitest (`vi.fn` y `vi.mock`) para aislar contextos, rutas, componentes visuales y almacenamiento del navegador.

```bash
npm run test:run
npm run test:coverage
```

Vitest está configurado para incluir todos los archivos JavaScript y JSX de `src`, excluyendo únicamente `main.jsx`, `setupTests.js` y los propios archivos de pruebas. El análisis genera resultados en consola y HTML/JSON en `coverage/`.

Interpretación por módulo:

- **Contextos:** validan persistencia de sesión, autenticación por rol, persistencia del carrito y reglas de stock.
- **Componentes:** verifican renderizado, estado disponible/agotado y eventos de interfaz.
- **Páginas de tienda:** cubren inicio, filtros y estado vacío de gremios.
- **Inicio de sesión y registro:** cubren validación y respuestas de error; `LoginPage` también verifica el redireccionamiento por rol.
- **Panel administrativo:** cubre métricas, filtros, permisos y acciones diferenciadas entre administrador y vendedor.
- **Utilidades y datos:** cubren corrección de rutas de imágenes y cálculo de ofertas.

Los reportes HTML permiten revisar líneas y ramas sin cubrir. La ejecución debe usarse con la aplicación completa y las pruebas deben ampliarse antes de aceptar cambios en módulos nuevos.

### Resultado actual

La batería integrada contiene pruebas distribuidas en diez archivos, incluyendo servicios Axios y errores HTTP. La medición final actual es:

- 36,65 % de sentencias
- 25,74 % de ramas
- 36,17 % de funciones
- 38,94 % de líneas

## Integración con Axios

El frontend incluye una instancia central de Axios y servicios por dominio:

- `src/servicios/api.js`: `baseURL`, timeout, token Bearer e interceptores.
- `src/servicios/errores.js`: traducción de errores de conexión y respuestas HTTP.
- `src/servicios/productos.js`: CRUD de productos y normalización de respuestas.
- `src/servicios/pedidos.js`: creación de pedidos mediante `POST /pedidos`.

Configuración Vite:

```text
.env.development -> http://localhost:8081/api/v1
.env.production  -> /api/v1
.env.example     -> plantilla de configuración
```

### Contratos que debe ofrecer el backend

| Operación | Endpoint esperado |
|---|---|
| Inicio de sesión | `POST /api/v1/auth/login` |
| Registro | `POST /api/v1/usuarios/registro` |
| Listar/filtrar productos | `GET /api/v1/productos` |
| Obtener producto | `GET /api/v1/productos/{id}` |
| Crear producto | `POST /api/v1/productos` |
| Actualizar producto | `PUT /api/v1/productos/{id}` |
| Eliminar producto | `DELETE /api/v1/productos/{id}` |
| Crear pedido | `POST /api/v1/pedidos` |

El catálogo incluye `discountPercent`. El frontend usa ese porcentaje para mostrar el precio tachado y el precio final, pero el servidor vuelve a calcularlo al crear la boleta y no confía en precios enviados por el navegador.

El login debe devolver un `token` JWT y un objeto `usuario` con nombre, apellidos, correo y tipo/rol. Los pedidos deben enviarse con `lineas`, `productoId` y `cantidad`; el precio y el total deben calcularse en el backend.

### Pendiente externo al frontend

- Proyecto Spring Boot con los endpoints anteriores.
- Configuración CORS para `http://localhost:5173`.
- Base de datos y modelos reales.
- Validación JWT y reglas por rol en Spring Security.
- Contrato definitivo de nombres de campos DTO.
- Publicación EC2/Nginx si se evalúa el desafío de producción.

## Estado del proyecto

Proyecto finalizado como demostración interactiva de una tienda de productos de Skyrim con flujo de compra, autenticación por roles y administración interna.
