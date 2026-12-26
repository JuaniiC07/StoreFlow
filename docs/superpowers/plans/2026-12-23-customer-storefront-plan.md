# Customer Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a public-facing Customer Storefront in the existing StoreFlow monorepo, allowing customers to browse products, manage a cart, and place orders with role-based authentication.

**Architecture:** Extend backend with `/api/v1/public` endpoints for product catalog and order management. Add a `shop` feature module in the Angular frontend with public routes for catalog, product details, cart, and authenticated routes for checkout and order history.

**Tech Stack:** NestJS, Prisma, Angular 20 (Standalone Components, Signals), Tailwind CSS (using Stitch design system), localStorage for cart persistence.

**Spec:** `storefront-design/stitch_storeflow_customer_storefront/storeflow_design_system.md`

## Global Constraints

- Angular 20 Standalone Components and Signals
- Backend: NestJS with SQLite/Prisma ORM
- Tailwind CSS: "class" strategy for dark/light mode
- Auth: JWT role-based access control (roles: ADMIN, OPERATOR, VIEWER, CLIENT)
- Cart persistence: localStorage sync to server on login

## Review Focus

1. **Security:** Customers must only access public product/category info and their own orders.
2. **Performance:** Product listing must be fast; cart state must remain consistent across page reloads.
3. **Data Integrity:** Orders must correctly decrement inventory during the checkout process (transactional).
4. **UX:** "Volver" navigation must be consistent; responsiveness must be checked across desktop/mobile views provided by Stitch.
5. **Authentification:** User session must correctly handle the transition between anonymous browsing and authenticated checkout (linking cart state).

---

### Task 1: Backend Public API Extensions

**Files:**
- Create: `backend/src/public/public.module.ts`
- Create: `backend/src/public/public.controller.ts`
- Create: `backend/src/public/public.service.ts`

**Interfaces:**
- Produces: `GET /api/v1/public/products`, `GET /api/v1/public/products/:id`, `GET /api/v1/public/categories`, `POST /api/v1/public/orders` (guarded), `GET /api/v1/public/orders` (guarded)

- [ ] **Step 1: Create public module and service with basic product/category fetching methods**
- [ ] **Step 2: Implement public controller with public product/category endpoints**
- [ ] **Step 3: Implement authenticated order endpoints (guard with CLIENT role)**
- [ ] **Step 4: Register public module in app.module.ts**
- [ ] **Step 5: Commit**

### Task 2: Frontend Shop Module Scaffolding

**Files:**
- Create: `frontend/src/app/features/shop/shop.routes.ts`
- Create: `frontend/src/app/features/shop/layout/shop-layout.component.ts`
- Modify: `frontend/src/app/app.routes.ts` (add /shop path)

**Interfaces:**
- Consumes: Backend `/api/v1/public`
- Produces: Routes `/shop/catalog`, `/shop/products/:id`

- [ ] **Step 1: Scaffold Shop Module structure and routes**
- [ ] **Step 2: Create Shop Layout component using Stitch Design System (Indigo/Slate palette)**
- [ ] **Step 3: Configure routes to use shop layout and standalone features**
- [ ] **Step 4: Commit**

### Task 3: Shop Catalog & Product Detail

**Files:**
- Create: `frontend/src/app/features/shop/catalog/catalog.component.ts`
- Create: `frontend/src/app/features/shop/product-detail/product-detail.component.ts`

**Interfaces:**
- Consumes: `/shop/catalog`, `/shop/products/:id`

- [ ] **Step 1: Implement Catalog View (Stitch grid layout, product cards with stock badges)**
- [ ] **Step 2: Implement Product Detail View (Stitch gallery, info, stock indicator, add-to-cart button)**
- [ ] **Step 3: Commit**

### Task 4: Cart & Checkout

**Files:**
- Create: `frontend/src/app/features/shop/cart/cart-drawer.component.ts`
- Create: `frontend/src/app/features/shop/checkout/checkout.component.ts`

**Interfaces:**
- Consumes: Cart state (localStorage), Order API

- [ ] **Step 1: Implement Cart Drawer Service (signals for state management)**
- [ ] **Step 2: Implement Cart Drawer Component**
- [ ] **Step 3: Implement Checkout View (Address form, order summary, simulated payment modal)**
- [ ] **Step 4: Commit**

### Task 5: Customer Authentication & Order History

**Files:**
- Create: `frontend/src/app/features/shop/auth/login.component.ts`
- Create: `frontend/src/app/features/shop/order-history/order-history.component.ts`

**Interfaces:**
- Consumes: Auth API, Order API

- [ ] **Step 1: Implement customer login/register (role CLIENT)**
- [ ] **Step 2: Implement Order History View (status pills, items list)**
- [ ] **Step 3: Commit**
