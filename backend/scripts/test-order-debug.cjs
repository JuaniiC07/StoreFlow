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

(async () => {
  console.log('--- REGISTER ---');
  const reg = await post('/auth/register', {
    email, password, firstName: 'E2E', lastName: 'User',
  });
  console.log('status:', reg.status);
  const token = reg.body.access_token;
  if (!token) {
    console.log('no token, aborting');
    return;
  }

  console.log('\n--- CREATE ORDER (empty items) ---');
  console.log(await post('/public/orders', { items: [], shippingAddress: 'Calle 1' }, token));

  console.log('\n--- GET /public/orders ---');
  const get = await fetch(`${BASE}/public/orders`, { headers: { Authorization: `Bearer ${token}` } });
  console.log('status:', get.status);
  console.log(await get.text());
})().catch((e) => console.error('FAIL:', e.message));