import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const officerHash = await bcrypt.hash('officer123', 12);


  await prisma.user.upsert({
    where: { email: 'srushclg@gmail.com' },
    update: {},
    create: {
      email: 'srushclg@gmail.com',
      phone: '9000000001',
      passwordHash: officerHash,
      role: 'DISTRICT_OFFICER',
      officer: {
        create: { name: 'Anand Kulkarni', district: 'Pune' },
      },
    },
  });

  await prisma.trainingCenter.upsert({
    where: { id: 'center-pune-1' },
    update: {},
    create: {
      id: 'center-pune-1',
      name: 'DIET Pune',
      address: 'Karve Road, Pune 411004',
      district: 'Pune',
      capacity: 50,
    },
  });

  console.log('✓ Seed complete');
}

main().catch(console.error).finally(() => prisma.$disconnect());
