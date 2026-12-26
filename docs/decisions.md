# Registro de Decisiones de Arquitectura (ADR) - StoreFlow

## ADR-001: Arquitectura Monolítica Modular
- **Contexto**: El sistema debe ser fácil de mantener, desplegar y entender para un portafolio profesional.
- **Decisión**: Usar un monolito modular con NestJS y Angular en lugar de microservicios.
- **Consecuencias**: Simplifica el despliegue y desarrollo local (un solo docker-compose) evitando complejidad prematura de red y orquestación.

## ADR-002: Prisma ORM sobre PostgreSQL
- **Contexto**: Se requiere tipeado estricto (Type Safety) y migraciones declarativas y limpias.
- **Decisión**: Utilizar Prisma ORM.
- **Consecuencias**: Altamente integrado con TypeScript, autocompletado nativo y cliente seguro contra inyecciones SQL.

## ADR-003: JWT para Autenticación Stateless
- **Contexto**: Facilidad de consumo por la SPA Angular.
- **Decisión**: Tokens JWT transmitidos vía cabecera `Authorization: Bearer <token>`.

## ADR-004: Soft Delete / Desactivación de Entidades
- **Contexto**: Evitar problemas de claves foráneas huérfanas en facturas o pedidos pasados si se borra un producto o categoría.
- **Decisión**: Implementar `isActive: boolean` en Product, Category y Supplier.
