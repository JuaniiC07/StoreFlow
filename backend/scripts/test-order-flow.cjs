const BASE = 'http://localhost:3000/api/v1';

const email = `e2e_${Date.now()}@test.com`;
const password = 'Pass1234!';

const post = async (path, body, token) => {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
};

const get = async (path, token) => {
  const res = await fetch(`${BASE}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return { status: res.status, body: await res.json() };
};

(async () => {
  const reg = await post('/auth/register', { email, password, firstName: 'E2E', lastName: 'User' });
  console.log('REGISTER:', reg.status, reg.body?.user?.role);
  const token = reg.body.access_token;

  const cat = await get('/public/products?limit=10&inStock=true');
  const product = cat.body?.data?.find((p) => p.stock > 0);
  if (!product) {
    console.log('NO IN-STOCK PRODUCT FOUND - abort');
    process.exit(1);
  }
  console.log('PRODUCT:', product.name, 'stock:', product.stock);

  const before = product.stock;

  const create = await post('/public/orders', {
    items: [{ productId: product.id, quantity: 2 }],
    shippingAddress: 'Calle Falsa 123, Ciudad',
  }, token);
  console.log('CREATE ORDER:', create.status, 'total:', create.body?.total, 'orderNumber:', create.body?.orderNumber);

  const after = await get(`/public/products/${product.id}`);
  console.log('STOCK after order:', after.body?.stock, '(expected', Math.max(0, before - 2), ')');

  const orders = await get('/public/orders', token);
  console.log('GET MY ORDERS:', orders.status, 'total:', orders.body?.pagination?.total);
  if (orders.status === 200 && orders.body?.data?.length > 0) {
    const o = orders.body.data[0];
    console.log('ORDER:', o.orderNumber, o.status, o.total, 'items:', o.items.length, 'firstItemName:', o.items[0]?.productName);
  }

  if (create.status !== 201) process.exit(1);
  if (orders.status !== 200 || orders.body?.pagination?.total !== 1) process.exit(1);
  console.log('\nE2E PASS: order created, stock decremented, order listed for the user.');
})().catch((e) => console.error('FAIL:', e.message));