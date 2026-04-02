/**
 * Test script for Multi-Shop System security hardening.
 * Usage: npx ts-node scripts/test-api-security.ts [API_KEY]
 */

const API_URL = 'http://localhost:3000/api/external/orders';
const apiKey = process.argv[2];

async function testSecurity() {
  console.log('🧪 STARTING SECURITY AUDIT...');
  console.log('---------------------------');

  // 1. Test Missing API Key
  console.log('\n[1] Testing Missing API Key (Expected: 401)');
  const res1 = await fetch(API_URL, { method: 'POST', body: JSON.stringify({}) });
  console.log(`Status: ${res1.status}`);

  // 2. Test Invalid API Key
  console.log('\n[2] Testing Invalid API Key (Expected: 403)');
  const res2 = await fetch(API_URL, { 
    method: 'POST', 
    headers: { 'x-api-key': 'invalid_secret_key' },
    body: JSON.stringify({}) 
  });
  console.log(`Status: ${res2.status}`);

  if (!apiKey) {
    console.log('\n⚠️  Skipping valid key tests. Provide an API key to complete the audit.');
    return;
  }

  // 3. Test Valid Key + Malformed Data
  console.log('\n[3] Testing Valid Key + Malformed Data (Expected: 422)');
  const res3 = await fetch(API_URL, { 
    method: 'POST', 
    headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName: 'J' }) // too short
  });
  console.log(`Status: ${res3.status}`);
  const data3 = await res3.json();
  console.log('Errors:', data3.details);

  // 4. Test Rate Limiting
  console.log('\n[4] Testing Rate Limiting (Spamming requests)');
  for (let i = 0; i < 60; i++) {
    const res = await fetch(API_URL, { 
      method: 'POST', 
      headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({}) 
    });
    if (res.status === 429) {
      console.log(`✅ Rate limited successfully at request #${i+1}`);
      break;
    }
  }

  console.log('\n---------------------------');
  console.log('✨ SECURITY AUDIT FINISHED.');
}

testSecurity().catch(console.error);
