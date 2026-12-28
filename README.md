# StoreFlow - Sistema de Gestión para E-commerce
<img width="1672" height="941" alt="Readme image" src="https://github.com/user-attachments/assets/af4cc7a4-cb62-4b26-afe9-fb048f5b759c" />

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red)](https://nestjs.com/)
[![Angular](https://img.shields.io/badge/Angular-17.x-blue)](https://angular.io/)

StoreFlow es una plataforma web profesional para administrar una tienda online, diseñada para demostrar habilidades de desarrollo full-stack y servir como base para un portafolio profesional.

## 📋 Descripción

StoreFlow permite gestionar completamente el ciclo de vida de una tienda online:
- **Productos y Categorías**: Gestión completa con búsqueda, filtros y estados
- **Inventario**: Movimiento de stock con historial y alertas
- **Proveedores**: Gestión de contactos y compras
- **Clientes**: Base de clientes con historial de pedidos
- **Pedidos**: Sistema de estados con transiciones validadas
- **Dashboard**: Métricas en tiempo real y reportes
- **Reportes**: Exportación a CSV

## 🔧 Tecnologías

### Frontend
- **Angular 17** con TypeScript
- **Angular Material** para componentes UI
- **Reactive Forms** para validación
- **Angular Router** con Guards protegidos
- **Axios** para comunicación con API
- **Jest** para testing

### Backend
- **Node.js 20** con TypeScript
- **NestJS** framework con arquitectura modular
- **PostgreSQL** como base de datos
- **Prisma ORM** para acceso a datos
- **Swagger/OpenAPI** para documentación
- **Jest + Supertest** para testing
- **JWT** para autenticación

### Infraestructura
- **Docker & Docker Compose**
- **ESLint & Prettier**
- **GitHub Actions** para CI/CD
- **Git** con estrategia de branches

## 🎯 Roles de Usuario

| Rol | Descripción | Permisos |
|-----|-------------|----------|
| **Administrador** | Acceso completo al sistema | CRUD en todos los módulos, gestión de usuarios |
| **Operador** | Gestión operativa | CRUD en productos, inventario, pedidos |
| **Visualizador** | Lectura y reportes | Ver dashboards, reportes, listados |

## 🚀 Tabla de Contenidos

- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Despliegue](#despliegue)

## ⚙️ Instalación

### Requisitos Previos

- Node.js >= 18.x
- npm >= 9.x
- Docker & Docker Compose
- PostgreSQL 15+

### Paso 1: Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/storeflow.git
cd storeflow
```

### Paso 2: Configurar variables de entorno

```bash
# Backend
cd backend
cp .env.example .env
# Editar .env con las variables correspondientes

# Frontend
cd ../frontend
cp src/environments/environment.example.ts src/environments/environment.ts
# Editar environment.ts con las variables correspondientes
```

### Paso 3: Ejecutar con Docker

```bash
docker-compose up -d
```

## 🔧 Configuración

### Variables de Entorno

#### Backend (.env)

```env
# App
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/storeflow

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRATION_TIME=7d

# Bcrypt
BCRYPT_SALT_ROUNDS=10

# Pagination
DEFAULT_PAGE_SIZE=10
MAX_PAGE_SIZE=100
```

#### Frontend (src/environments/environment.ts)

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api/v1',
  // ...
};
```

## 🏃‍♂️ Ejecución

### Desarrollo

```bash
# Levantar todo con Docker
docker-compose up -d

# O ejecutar por componentes

# backend
cd backend
npm install
npm run start:dev

# frontend
cd frontend
npm install
npm start

# Database seed (datos de ejemplo)
cd backend
npm run prisma:seed
```

### Producción

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 📁 Estructura del Proyecto

```
storeflow/
├── backend/                 # API NestJS
│   ├── src/
│   │   ├── auth/           # Autenticación y autorización
│   │   ├── users/          # Gestión de usuarios
│   │   ├── products/       # CRUD de productos
│   │   ├── categories/     # CRUD de categorías
│   │   ├── inventory/      # Movimiento de inventario
│   │   ├── suppliers/      # Gestión de proveedores
│   │   ├── customers/      # Gestión de clientes
│   │   ├── orders/         # Sistema de pedidos
│   │   ├── dashboard/      # Métricas del dashboard
│   │   ├── reports/        # Generación de reportes
│   │   └── common/         # Utilidades compartidas
│   ├── test/               # Tests
│   ├── prisma/             # Schema y migraciones
│   └── Dockerfile
│
├── frontend/                # Aplicación Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/       # Servicios y guards globales
│   │   │   ├── shared/       # Componentes reutilizables
│   │   │   ├── auth/       # Login/registro
│   │   │   ├── layout/     # Sidebar y header
│   │   │   ├── dashboard/  # Vista principal
│   │   │   ├── products/   # Gestión de productos
│   │   │   ├── inventory/  # Inventario
│   │   │   ├── suppliers/  # Proveedores
│   │   │   ├── customers/  # Clientes
│   │   │   ├── orders/     # Pedidos
│   │   │   └── reports/    # Reportes
│   │   └── environments/
│   └── Dockerfile
│
├── docs/                    # Documentación
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-specification.md
│   ├── roadmap.md
│   └── decisions.md
│
├── docker-compose.yml
├── docker-compose.prod.yml
├── .eslintrc.json
├── .prettierrc
├── jest.config.js
├── package.json
└── README.md
```

## 📖 API Documentation

La documentación completa de la API está disponible en:

```
GET http://localhost:3000/api/v1/docs
```

Utiliza Swagger UI para explorar y probar los endpoints.

## 🧪 Testing

### Backend

```bash
# Tests unitarios
npm run test

# Tests con coverage
npm run test:cov

# Tests de integración
npm run test:integration

# E2E Tests
npm run test:e2e
```

### Frontend

```bash
# Tests unitarios
npm run test

# Tests con coverage
npm run test:cov

# Test runner
npm run test:ui
```

## 📦 Despliegue

### Docker

El proyecto incluye Dockerfiles para frontend y backend:

```bash
# Build de imágenes
docker-compose build

# Deploy
docker-compose up -d
```

### CI/CD

GitHub Actions pipeline incluye:
- Build de imágenes Docker
- Tests automáticos
- Linting
- Deploy opcional a Render/Railway

## 🎨 Vista Previa

### Login
![Login Screen](docs/screenshots/login.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Product Management
![Products](docs/screenshots/products.png)

## 🤝 Contribución

1. Fork del repositorio
2. Crear una rama feature (`git checkout -b feature/NuevaFuncionalidad`)
3. Commit de cambios (`git commit -m 'Añadir funcionalidad X'`)
4. Push a rama (`git push origin feature/NuevaFuncionalidad`)
5. Abrir Pull Request

## 📝 Licencia

Este proyecto está bajo la licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📧 Contacto

Para dudas o sugerencias, contacta a [tu-email@dominio.com].
