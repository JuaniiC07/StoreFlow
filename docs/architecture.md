# Arquitectura del Sistema - StoreFlow

## 1. Visión General

StoreFlow es una aplicación monolítica bien organizada que implementa una arquitectura hexagonal (puertas y adaptadores) con separación clara de responsabilidades. El sistema está dividido en capas que facilitan el mantenimiento, las pruebas y la escalabilidad futura.

## 2. Principios Arquitectónicos

- **Modularidad**: Cada dominio tiene su propio módulo independiente
- **Separación de responsabilidades**: Controllers → Services → Repositories
- **Inyección de dependencias**: NestJS injector para desacoplamiento
- **DTOs para validación**: Entradas validadas antes de procesar
- **Patrón Repository**: Abstracción del acceso a datos
- **Guards y Interceptors**: Middleware para seguridad y logging

## 3. Arquitectura del Backend (NestJS)

### 3.1 Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Angular)                        │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP API
┌────────────────────────▼────────────────────────────────────────┐
│                        API Gateway                             │
│                    (NestJS Controllers)                          │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┬───────────────┐
         │               │               │               │
         ▼               ▼               ▼               ▼
┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│   Auth        │ │   Products    │ │   Orders      │ │   Inventory   │
│   Module      │ │   Module      │ │   Module      │ │   Module      │
├───────────────┤ ├───────────────┤ ├───────────────┤ ├───────────────┤
│ AuthService   │ │ ProductService│ │ OrderService  │ │ InventorySvc  │
│ UserGuard     │ │ CategorySvc   │ │ CustomerSvc   │ │ MovementsSvc  │
│ JwtStrategy   │ │ SearchService │ │ StockService  │ │ StockValidator│
└───────┬───────┘ └───────┬───────┘ └───────┬───────┘ └───────┬───────┘
        │                 │                 │                 │
        └───────────────┼─────────────────┼─────────────────┘
                        │                 │
                        ▼                 ▼
              ┌───────────────────┐ ┌───────────────────┐
              │   Prisma        │ │   Database        │
              │   Repository    │ │   (PostgreSQL)      │
              └───────────────────┘ └───────────────────┘
```

### 3.2 Módulos del Backend

| Módulo | Responsabilidad | Archivos Clave |
|--------|-----------------|----------------|
| **auth/** | Registro, login, JWT, roles | `auth.controller.ts`, `auth.service.ts`, `jwt.strategy.ts`, `roles.guard.ts` |
| **users/** | Gestión de usuarios | `users.controller.ts`, `users.service.ts`, `users.repository.ts` |
| **products/** | CRUD productos, búsqueda | `products.controller.ts`, `products.service.ts`, `products.repository.ts` |
| **categories/** | CRUD categorías | `categories.controller.ts`, `categories.service.ts` |
| **inventory/** | Movimientos, stock, alertas | `inventory.controller.ts`, `movements.service.ts` |
| **suppliers/** | Proveedores, compras | `suppliers.controller.ts`, `suppliers.service.ts` |
| **customers/** | Clientes | `customers.controller.ts`, `customers.service.ts` |
| **orders/** | Pedidos, items, estados | `orders.controller.ts`, `orders.service.ts`, `order-items.service.ts` |
| **dashboard/** | Métricas, estadísticas | `dashboard.controller.ts`, `metrics.service.ts` |
| **reports/** | Generación CSV | `reports.controller.ts`, `reports.service.ts` |
| **common/** | Utilidades, filtros | `dto/`, `guards/`, `interceptors/`, `pipes/` |

### 3.3 Capas del Backend

```
src/
├── modules/              # Módulos de negocio (feature modules)
├── common/               # Código reutilizable
│   ├── guards/          # Guards (RolesGuard, JwtAuthGuard)
│   ├── interceptors/    # Interceptors (Logging, Errors)
│   ├── decorators/      # Decoradores (@Roles, @User)
│   ├── dtos/            # DTOs base y interfaces
│   ├── filters/         # Exception filters
│   ├── middleware/      # Middleware
│   └── pipes/           # Validation pipes
├── config/               # Configuración de apps
│   ├── app.config.ts
│   └── database.config.ts
├── main.ts               # Entry point
└── app.module.ts         # Root module
```

## 4. Arquitectura del Frontend (Angular)

### 4.1 Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                        Navegador (Browser)                        │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTP API
┌────────────────────────▼────────────────────────────────────────┐
│                        APP MODULES                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │Dashboard│ │Products │ │Orders   │ │Auth     │ │Layout   │   │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘   │
└────────┼─────────┼─────────┼────────┼─────────┼─────────┘
         │         │         │        │         │
         ▼         ▼         ▼        ▼         ▼
┌────────────────────────────────────────────────────────┐
│                    SHARED MODULE                     │
│  - Componentes reutilizables                         │
│  - Servicios compartidos                             │
│  - Pipes y directivas                                │
└─────────┬─────────────────────────┬─────────────────┘
          │                         │
          ▼                         ▼
┌──────────────────────────────────┐ ┌─────────────────────────┐
│         CORE MODULE              │ │         STATE           │
│  - AuthGuard                     │ │                         │
│  - HttpInterceptor               │ │  NgRx Store (Opcional)  │
│  - TokenService                  │ │  Actions & Reducers     │
│  - ApiService                    │ │                         │
└──────────────────────────────────┘ └─────────────────────────┘
```

### 4.2 Estructura del Frontend

```
src/
├── app/
│   ├── core/                  # Servicios singleton
│   │   ├── services/          # api.service.ts, auth.service.ts
│   │   ├── guards/            # auth.guard.ts, roles.guard.ts
│   │   ├── interceptors/      # auth.interceptor.ts, error.interceptor.ts
│   │   └── core.module.ts
│   │
│   ├── shared/                # Componentes reutilizables
│   │   ├── components/        # Reusable components
│   │   ├── services/          # Shared services
│   │   ├── pipes/             # Custom pipes
│   │   ├── models/            # Interfaces y tipos
│   │   └── shared.module.ts
│   │
│   ├── auth/                  # Módulo de autenticación
│   │   ├── components/
│   │   ├── services/
│   │   ├── guards/
│   │   └── auth.module.ts
│   │
│   ├── dashboard/             # Dashboard principal
│   ├── products/              # Gestión de productos
│   ├── categories/              # Gestión de categorías
│   ├── inventory/             # Inventario
│   ├── suppliers/             # Proveedores
│   ├── customers/             # Clientes
│   ├── orders/                # Pedidos
│   ├── reports/               # Reportes
│   │
│   ├── layout/                # Layout general
│   │   ├── components/
│   │   ├── services/
│   │   └── layout.component.ts
│   │
│   └── app.module.ts
│
├── assets/
├── environments/
│   ├── environment.ts         # Desarrollo
│   └── environment.prod.ts    # Producción
│
└── styles.css
```

## 5. Modelo de Datos

### 5.1 Diagrama Entidad-Relación (ERD)

```
┌─────────────┐       ┌─────────────┐
│     User    │──────►│    Role     │
└─────────────┘  M   └─────────────┘
       │
       │ has
       ▼
┌─────────────┐
│   AuditLog  │
└─────────────┘

┌─────────────┐
│   Product   │
└─────────────┘
       │
       ├── belongs to
       ▼
┌─────────────┐       ┌─────────────┐
│  Category   │◄──────│   Brand     │
└─────────────┘       └─────────────┘
       │
       │ has many
       ▼
┌─────────────┐
│  OrderItem  │
└─────────────┘
       │
       └── references
       ▼
┌─────────────┐
│   Order     │──────►│   Customer  │
└─────────────┘       └─────────────┘
       │
       ├── has
       ▼
┌─────────────┐
│ Payment     │
└─────────────┘

┌─────────────┐
│InventoryMov.│
└─────────────┘
       │
       ├── belongs to
       ▼
┌─────────────┐       ┌─────────────┐
│   Product   │◄──────│   User      │
└─────────────┘       └─────────────┘
       │
       ├── belongs to
       ▼
┌─────────────┐
│ Supplier    │
└─────────────┘
```

### 5.2 Diagrama de Relaciones

```
User 1 ── M → Role
User 1 ── M → Order (created_by)
User 1 ── M → InventoryMovement (created_by)
User 1 ── M → AuditLog (user_id)

Product 1 ── 1 → Category
Product 1 ── 1 → Brand (opcional)
Product 1 ── M → OrderItem
Product 1 ── M → InventoryMovement
Product 1 ── M → PurchaseItem
Product M ── M → Supplier (via Purchase)

Category 1 ── M → Product

Customer 1 ── M → Order
Customer 1 ── M → Address (default_address_id)

Order 1 ── M → OrderItem
Order 1 ── 1 → Customer
Order 1 ── 1 → Payment (optional)
Order 1 ── 0/1 → Shipment

Order M ── M → Product (via OrderItem)

Supplier 1 ── M → Purchase
Purchase M ── M → Product (via PurchaseItem)

InventoryMovement 1 ── 1 → Product
InventoryMovement 1 ── 1 → User (creator)
```

## 6. Diagramas de Secuencia

### 6.1 Flujo de Login

```
User → Frontend: POST /login
Frontend → Backend: POST /auth/login {email, password}
Backend: Validate credentials
Backend: Generate JWT
Backend → Frontend: 200 {access_token, user}
Frontend: Store token (localStorage)
Frontend → User: Dashboard view
```

### 6.2 Flujo de Crear Producto

```
User → Frontend: Form /products/new
Frontend → Backend: POST /products {data}
Backend: Validate DTO
Backend: Check category exists
Backend: Create product in DB
Backend → Frontend: 201 {product}
Frontend: Redirect to product list
```

### 6.3 Flujo de Crear Pedido

```
User → Frontend: Cart → Checkout
Frontend → Backend: POST /orders {items[]}
Backend: Validate stock
Backend: Calculate totals
Backend: Create order with items
Backend: Update inventory
Backend: Generate order number
Backend → Frontend: 201 {order}
Frontend: Redirect to order detail
```

## 7. Seguridad

### 7.1 Mecanismos de Seguridad

1. **Autenticación**: JWT con refresh tokens
2. **Autorización**: Guards basados en roles
3. **CORS**: Configurado para solo dominios autorizados
4. **Password Hashing**: bcrypt con salt
5. **Validación**: DTOs con class-validator
6. **Rate Limiting**: (Futuro) express-rate-limit

### 7.2 Headers de Seguridad

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: default-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## 8. Configuración de Despliegue

### 8.1 Docker Compose (Desarrollo)

```yaml
services:
  backend:
    build: ./backend
    ports: ["3000:3000"]
    volumes: ["./backend:/app"]
    depends_on: [postgres]
  
  frontend:
    build: ./frontend
    ports: ["4200:80"]
  
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: storeflow
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes: ["postgres_data:/var/lib/postgresql/data"]
```

### 8.2 Multi-stage Build

```dockerfile
# Backend
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["node", "dist/main"]
```

## 9. Decisiones Técnicas

| Decisión | Alternativas | Elegida | Razón |
|----------|-------------|---------|-------|
| Framework Backend | Express, NestJS, Fastify | NestJS | Patrón modular, integración Swagger, comunidad grande |
| ORM | TypeORM, Prisma | Prisma | Type Safety, migraciones elegantes, query builder |
| UI Library | Angular Material, PrimeNG, Tailwind | Angular Material | Oficial, consistente, accesible |
| Auth | JWT, OAuth2, Session | JWT | Stateless, fácil para SPA, escalable |
| Testing Backend | Jest, Mocha, Vitest | Jest | Documentación oficial NestJS, fácil setup |

## 10. Escalabilidad

### 10.1 Horizontal
- Estado en JWT (stateless)
- Base de datos compartida
- Load balancer

### 10.2 Vertical
- Índices en PostgreSQL
- Caching con Redis (futuro)
- Read replicas (futuro)

### 10.3 Microservicios (Futuro)
- Orders Service
- Products Service
- Payments Service
- Notifications Service