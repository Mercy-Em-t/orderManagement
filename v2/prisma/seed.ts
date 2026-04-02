// @ts-ignore
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SHOPS_DATA = [
  {
    name: 'FreshBite Kitchen',
    category: 'Food',
    contact: '+1-555-0101',
    products: [
      { name: 'Jollof Rice', price: 1500 },
      { name: 'Grilled Chicken', price: 2000 },
      { name: 'Fried Plantains', price: 800 },
    ],
  },
  {
    name: 'QuickMart Groceries',
    category: 'Groceries',
    contact: '+1-555-0202',
    products: [
      { name: 'Rice (5kg)', price: 3500 },
      { name: 'Tomato Paste (can)', price: 500 },
      { name: 'Palm Oil (1L)', price: 1200 },
    ],
  },
  {
    name: 'StyleHub Apparel',
    category: 'Fashion',
    contact: '+1-555-0303',
    products: [
      { name: 'Cotton T-Shirt', price: 4500 },
      { name: 'Jogger Pants', price: 6500 },
      { name: 'Sneakers (size 42)', price: 18000 },
    ],
  },
];

async function main() {
  console.log('🌱 Seeding database...');

  for (const shop of SHOPS_DATA) {
    const createdShop = await prisma.shop.create({
      data: {
        name: shop.name,
        category: shop.category,
        contact: shop.contact,
        products: {
          create: shop.products as any,
        },
      },
    });
    console.log(`✅ Created shop: ${createdShop.name}`);
  }

  console.log('✨ Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
