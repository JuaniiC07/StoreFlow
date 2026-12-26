# Esquema de Base de Datos - StoreFlow (PostgreSQL + Prisma)

## 1. Diseño General de Entidades y Tablas

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum RoleName {
  ADMIN
  OPERATOR
  VIEWER
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PREPARING
  SHIPPED
  DELIVERED
  CANCELLED
}

enum PaymentStatus {
  PENDING
  APPROVED
  REJECTED
  REFUNDED
}

enum MovementType {
  IN
  OUT
  ADJUSTMENT
}

model Role {
  id          String   @id @default(uuid())
  name        RoleName @unique
  description String?
  users       User[]

  @@map("roles")
}

model User {
  id                 String              @id @default(uuid())
  email              String              @unique
  password           String
  firstName          String              @map("first_name")
  lastName           String              @map("last_name")
  isActive           Boolean             @default(true) @map("is_active")
  roleId             String              @map("role_id")
  role               Role                @relation(fields: [roleId], references: [id])
  inventoryMovements InventoryMovement[]
  auditLogs          AuditLog[]
  createdAt          DateTime            @default(now()) @map("created_at")
  updatedAt          DateTime            @updatedAt @map("updated_at")

  @@map("users")
}

model Category {
  id          String    @id @default(uuid())
  name        String    @unique
  description String?
  isActive    Boolean   @default(true) @map("is_active")
  products    Product[]
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  @@map("categories")
}

model Brand {
  id        String    @id @default(uuid())
  name      String    @unique
  products  Product[]
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  @@map("brands")
}

model Product {
  id                 String              @id @default(uuid())
  sku                String              @unique
  name               String
  description        String?
  price              Decimal             @db.Decimal(10, 2)
  costPrice          Decimal             @db.Decimal(10, 2) @map("cost_price")
  stock              Int                 @default(0)
  minStock           Int                 @default(5) @map("min_stock")
  weight             Float?
  images             String[]            @default([])
  isActive           Boolean             @default(true) @map("is_active")
  categoryId         String              @map("category_id")
  category           Category            @relation(fields: [categoryId], references: [id])
  brandId            String?             @map("brand_id")
  brand              Brand?              @relation(fields: [brandId], references: [id])
  orderItems         OrderItem[]
  inventoryMovements InventoryMovement[]
  purchaseItems      PurchaseItem[]
  createdAt          DateTime            @default(now()) @map("created_at")
  updatedAt          DateTime            @updatedAt @map("updated_at")

  @@index([sku])
  @@index([name])
  @@index([categoryId])
  @@map("products")
}

model Customer {
  id        String    @id @default(uuid())
  firstName String    @map("first_name")
  lastName  String    @map("last_name")
  email     String    @unique
  phone     String?
  address   String?
  orders    Order[]
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  @@index([email])
  @@map("customers")
}

model Supplier {
  id        String     @id @default(uuid())
  name      String
  email     String     @unique
  phone     String?
  address   String?
  isActive  Boolean    @default(true) @map("is_active")
  purchases Purchase[]
  createdAt DateTime   @default(now()) @map("created_at")
  updatedAt DateTime   @updatedAt @map("updated_at")

  @@map("suppliers")
}

model Order {
  id              String        @id @default(uuid())
  orderNumber     String        @unique @map("order_number")
  customerId      String        @map("customer_id")
  customer        Customer      @relation(fields: [customerId], references: [id])
  status          OrderStatus   @default(PENDING)
  paymentStatus   PaymentStatus @default(PENDING) @map("payment_status")
  shippingAddress String        @map("shipping_address")
  subtotal        Decimal       @db.Decimal(10, 2)
  discount        Decimal       @default(0) @db.Decimal(10, 2)
  shippingCost    Decimal       @default(0) @db.Decimal(10, 2) @map("shipping_cost")
  total           Decimal       @db.Decimal(10, 2)
  items           OrderItem[]
  payment         Payment?
  shipment        Shipment?
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")

  @@index([orderNumber])
  @@index([customerId])
  @@index([status])
  @@map("orders")
}

model OrderItem {
  id        String   @id @default(uuid())
  orderId   String   @map("order_id")
  order     Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId String   @map("product_id")
  product   Product  @relation(fields: [productId], references: [id])
  quantity  Int
  unitPrice Decimal  @db.Decimal(10, 2) @map("unit_price")
  subtotal  Decimal  @db.Decimal(10, 2)

  @@map("order_items")
}

model InventoryMovement {
  id          String       @id @default(uuid())
  productId   String       @map("product_id")
  product     Product      @relation(fields: [productId], references: [id])
  type        MovementType
  quantity    Int
  reason      String
  userId      String       @map("user_id")
  user        User         @relation(fields: [userId], references: [id])
  referenceId String?      @map("reference_id")
  createdAt   DateTime     @default(now()) @map("created_at")

  @@index([productId])
  @@index([createdAt])
  @@map("inventory_movements")
}

model Purchase {
  id         String         @id @default(uuid())
  supplierId String         @map("supplier_id")
  supplier   Supplier       @relation(fields: [supplierId], references: [id])
  total      Decimal        @db.Decimal(10, 2)
  items      PurchaseItem[]
  createdAt  DateTime       @default(now()) @map("created_at")

  @@map("purchases")
}

model PurchaseItem {
  id         String   @id @default(uuid())
  purchaseId String   @map("purchase_id")
  purchase   Purchase @relation(fields: [purchaseId], references: [id], onDelete: Cascade)
  productId  String   @map("product_id")
  product    Product  @relation(fields: [productId], references: [id])
  quantity   Int
  unitCost   Decimal  @db.Decimal(10, 2) @map("unit_cost")

  @@map("purchase_items")
}

model Payment {
  id            String        @id @default(uuid())
  orderId       String        @unique @map("order_id")
  order         Order         @relation(fields: [orderId], references: [id])
  provider      String        @default("SIMULATED")
  transactionId String?       @map("transaction_id")
  amount        Decimal       @db.Decimal(10, 2)
  status        PaymentStatus
  createdAt     DateTime      @default(now()) @map("created_at")

  @@map("payments")
}

model Shipment {
  id             String    @id @default(uuid())
  orderId        String    @unique @map("order_id")
  order          Order     @relation(fields: [orderId], references: [id])
  carrier        String
  trackingNumber String?   @map("tracking_number")
  shippedAt      DateTime? @map("shipped_at")
  deliveredAt    DateTime? @map("delivered_at")

  @@map("shipments")
}

model AuditLog {
  id        String   @id @default(uuid())
  userId    String?  @map("user_id")
  user      User?    @relation(fields: [userId], references: [id])
  action    String
  entity    String
  entityId  String   @map("entity_id")
  details   Json?
  createdAt DateTime @default(now()) @map("created_at")

  @@map("audit_logs")
}
```

## 2. Decisiones sobre Integridad e Historial

- **Soft Delete vs Hard Delete**: Categorías y Productos utilizan `isActive: Boolean`. No eliminamos físicamente para mantener integridad histórica en pedidos.
- **Auditoría de Precios**: `OrderItem` guarda `unitPrice` al momento de la compra para que futuros cambios de precio en `Product` no alteren los totales históricos.
- **Restricción de Borrado**: No se permite desactivar o eliminar una categoría que posea productos activos.
