const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const clientRole = await prisma.role.findUnique({ where: { name: 'CLIENT' } });
  if (!clientRole) {
    console.error('Role CLIENT not found');
    return;
  }
  
  const user = await prisma.user.update({
    where: { email: 'correodeprueba@gmail.com' },
    data: { roleId: clientRole.id }
  });
  
  console.log('User updated to CLIENT:', user.email);
}

main().catch(e => console.error(e)).finally(() => prisma.$disconnect());