# Roadmap por Fases - StoreFlow

## Fase 1: Base del Proyecto e Infraestructura (Entregables)
- Estructura vacía e inicialización NestJS (Backend) + Angular 17 (Frontend)
- `docker-compose.yml` con servicios `postgres`, `backend`, `frontend`
- Configuración de ESLint, Prettier y scripts npm en la raíz

## Fase 2: Base de Datos & Autenticación (Entregables)
- Modelado de Prisma Schema y migración inicial a PostgreSQL
- Seed con Roles (`ADMIN`, `OPERATOR`, `VIEWER`), Admin por defecto y datos demo
- Módulo Auth con Bcrypt y JWT Strategy
- Guards de autenticación y autorización en NestJS y Angular

## Fase 3: Productos, Categorías e Inventario (Entregables)
- CRUD backend + frontend de Categorías y Productos
- Control de stock y registro de `InventoryMovement` automáticos y manuales
- Alertas de stock bajo en UI

## Fase 4: Clientes, Proveedores y Pedidos (Entregables)
- Módulos CRUD Backend/Frontend de Clientes y Proveedores
- Creación de Pedidos con lógica de reducción/restauración de stock y transiciones de estado
- Módulo de pago simulado integrado a Pedidos

## Fase 5: Dashboard & Reportes (Entregables)
- Endpoint y UI del Dashboard con tarjetas de métricas y gráficos (Chart.js / Angular Material)
- Módulo de exportación de Reportes a CSV

## Fase 6: Calidad, Testing y Entrega Final (Entregables)
- Cobertura de pruebas unitarias (Services) e integración (Controllers / Supertest)
- Documentación Swagger lista en `/api/v1/docs`
- CI/CD en GitHub Actions
