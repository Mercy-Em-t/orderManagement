const { execSync } = require('child_process');
const crypto = require('crypto');

// Secrets to upload
const secrets = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://neondb_owner:npg_g03rtflmqaAJ@ep-lively-queen-a4yc14kt-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require&pgbouncer=true',
  SYSTEM_NAME: 'Centralized Multi-Shop Ordering System V2',
  RATE_LIMIT_MAX_REQUESTS: '60',
  RATE_LIMIT_WINDOW_SECONDS: '60',
  JWT_SECRET: crypto.randomBytes(32).toString('hex'),
  WEBHOOK_SECRET: crypto.randomBytes(24).toString('hex')
};

console.log('🚀 Pushing Environment Variables to Vercel...');

for (const [key, value] of Object.entries(secrets)) {
  try {
    // Attempt to remove existing key just in case to prevent dupe prompts
    execSync(`vercel env rm ${key} production --yes`, { stdio: 'ignore' });
  } catch (e) {
    // Ignore error if it doesn't exist
  }

  try {
    // Vercel CLI 50.x syntax
    // vercel env add KEY production --value VALUE --yes
    const cmd = `vercel env add ${key} production --value "${value}" --yes`;
    execSync(cmd, { stdio: 'ignore' });
    console.log(`✅ Uploaded: ${key}`);
  } catch (err) {
    console.error(`❌ Failed to upload: ${key}`);
    console.error(err.message);
  }
}

console.log('✅ Environment variables are set in Vercel.');
console.log('🚀 Starting Vercel Production Deployment...');

try {
  // Use spawn to pipe the deployment output directly to the terminal
  const { spawnSync } = require('child_process');
  const deploy = spawnSync('vercel', ['--prod', '--yes'], { stdio: 'inherit', shell: true });
  if (deploy.status === 0) {
    console.log('\\n✅ Vercel Deployment Completed successfully!');
  } else {
    console.error('\\n❌ Vercel Deployment Failed.');
  }
} catch (err) {
  console.error(err);
}
