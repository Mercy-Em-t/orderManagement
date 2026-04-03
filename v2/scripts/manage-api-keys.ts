import { prisma } from '../lib/prisma';
import { generateApiKey, hashApiKey } from '../lib/auth';

/**
 * CLI script to manage API keys for the production system.
 * Usage: ts-node scripts/manage-api-keys.ts [name] [role: admin|shop|external]
 */

async function createKey(name: string, role: string) {
  const rawKey = generateApiKey();
  const hashedKey = await hashApiKey(rawKey);

  const apiKey = await prisma.apiKey.create({
    data: {
      key: hashedKey,
      name: name,
      role: role as any, // admin, shop, external
      active: true,
    }
  });

  console.log('\n🔐 NEW API KEY GENERATED');
  console.log('-------------------------');
  console.log(`Name: ${name}`);
  console.log(`Role: ${role}`);
  console.log(`ID:   ${apiKey.id}`);
  console.log(`KEY:  ${rawKey}`);
  console.log('-------------------------');
  console.log('⚠️  IMPORTANT: Copy this key now! It is hashed in the database and cannot be recovered.');
}

const [,, name, role] = process.argv;

if (!name || !role) {
  console.log('Usage: npx ts-node --project tsconfig.json scripts/manage-api-keys.ts [name] [role]');
  process.exit(1);
}

createKey(name, role)
  .catch(err => {
    console.error('Failed to create API key:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
