import { prisma } from './prisma';
import { createHash, randomBytes } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-for-dev-only');

export function hashApiKey(key: string): string {
  return createHash('sha256').update(key).digest('hex');
}

export function generateApiKey(): string {
  return `sk_${randomBytes(24).toString('hex')}`;
}

export async function validateApiKey(key: string) {
  const hashedKey = hashApiKey(key);
  const apiKeyRecord = await prisma.apiKey.findUnique({
    where: { key: hashedKey },
  });

  if (!apiKeyRecord || !apiKeyRecord.active) return null;
  if (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date()) return null;

  return {
    id: apiKeyRecord.id,
    name: apiKeyRecord.name,
    role: apiKeyRecord.role,
  };
}

export async function createSessionToken(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch (err) {
    return null;
  }
}
