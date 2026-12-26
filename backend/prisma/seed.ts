import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seeding...');

  // 1. Crear Roles
  const roles = [
    { name: 'ADMIN', description: 'Administrador con acceso total' },
    { name: 'OPERATOR', description: 'Operador con acceso a gestión de productos y pedidos' },
    { name: 'VIEWER', description: 'Visualizador con acceso a reportes y consultas' },
    { name: 'CLIENT', description: 'Cliente de la tienda pública' },
  ];

  console.log('Creating roles...');
  for (const role of roles) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  // 2. Crear Usuario Admin por defecto
  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  
  if (adminRole) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await prisma.user.upsert({
      where: { email: 'admin@storeflow.com' },
      update: {},
      create: {
        email: 'admin@storeflow.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'StoreFlow',
        roleId: adminRole.id,
      },
    });
    console.log('✅ Admin user created: admin@storeflow.com / admin123');
  }

  // 3. Crear Categorías de prueba
  const categories = ['Electrónica', 'Ropa', 'Hogar', 'Deportes'];
  console.log('Creating initial categories...');
  for (const catName of categories) {
    await prisma.category.upsert({
      where: { name: catName },
      update: {},
      create: { name: catName, description: `Categoría de ${catName}` },
    });
  }

  console.log('🏁 Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
