# Especificación de API REST - StoreFlow

Prefijo base de endpoints: `/api/v1`

## 1. Auth & Usuarios
- `POST /auth/register` - Registrar usuario inicial
- `POST /auth/login` - Obtener JWT Bearer token
- `GET /auth/me` - Obtener perfil del usuario autenticado
- `GET /users` - Listar usuarios (Admin)
- `PATCH /users/:id/role` - Asignar rol a usuario (Admin)

## 2. Productos & Categorías
- `GET /products` - Listar con filtros (search, category, stock, isActive), ordenación y paginación
- `POST /products` - Crear producto (Admin/Operator)
- `GET /products/:id` - Detalle de producto
- `PUT /products/:id` - Actualizar producto
- `PATCH /products/:id/status` - Activar/desactivar producto
- `GET /categories` - Listar categorías
- `POST /categories` - Crear categoría
- `PUT /categories/:id` - Editar categoría

## 3. Inventario
- `GET /inventory/movements` - Historial de movimientos de stock
- `POST /inventory/movements` - Registrar entrada/salida/ajuste manual de stock
- `GET /inventory/low-stock` - Productos por debajo del stock mínimo

## 4. Clientes & Proveedores
- `GET /customers` - Listar clientes
- `POST /customers` - Crear cliente
- `GET /suppliers` - Listar proveedores
- `POST /suppliers` - Crear proveedor

## 5. Pedidos (Orders)
- `GET /orders` - Listar pedidos con filtros por fecha, cliente, estado
- `POST /orders` - Crear pedido (Descuenta stock e inserta movimientos)
- `GET /orders/:id` - Detalle con items, cliente, pago y envío
- `PATCH /orders/:id/status` - Transición de estado (`PENDING` -> `CONFIRMED` -> `PREPARING` -> `SHIPPED` -> `DELIVERED` o `CANCELLED`)
- `POST /orders/:id/simulated-payment` - Procesar pago simulado

## 6. Dashboard & Reportes
- `GET /dashboard/metrics` - Totales de ventas, pedidos, ticket promedio y stock bajo
- `GET /dashboard/charts/sales-by-category` - Métricas de ventas agrupadas
- `GET /reports/sales/csv` - Exportar reporte de ventas a CSV
- `GET /reports/inventory/csv` - Exportar estado de inventario a CSV
