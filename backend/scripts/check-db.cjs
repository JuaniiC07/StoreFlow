const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

(async () => {
  const users = await p.user.findMany({
    select: { id: true, email: true, role: true, isActive: true },
  });
  console.log('USERS:', JSON.stringify(users, null, 2));

  const customers = await p.customer.findMany({
    select: { id: true, email: true },
  });
  console.log('CUSTOMERS:', JSON.stringify(customers, null, 2));

  const orders = await p.order.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: { id: true, orderNumber: true, status: true, customerId: true, total: true },
  });
  console.log('ORDERS:', JSON.stringify(orders, null, 2));

  const products = await p.product.findMany({
    take: 3,
    select: { id: true, name: true, price: true, stock: true, isActive: true },
  });
  console.log('PRODUCTS:', JSON.stringify(products, null, 2));

  await p.$disconnect();
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});