import { prisma } from './prisma';
import { SignJWT, jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-for-dev-only');

export async function hashApiKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function generateApiKey(): string {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  const hex = Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
  return `sk_${hex}`;
}

export async function validateApiKey(key: string) {
  const hashedKey = await hashApiKey(key);
  const apiKeyRecord = await prisma.apiKey.findUnique({
    where: { key: hashedKey },
  });

  if (!apiKeyRecord || !apiKeyRecord.active) return null;
  if (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date()) return null;

  return {
    id: apiKeyRecord.id,
    name: apiKeyRecord.name,
    role: apiKeyRecord.role,
    systemId: apiKeyRecord.systemId,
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
