import { getPayload } from 'payload';
import config from '../payload.config';

if (process.env.NODE_ENV === 'production') throw new Error('Local admin seeding is disabled in production.');

const payload = await getPayload({ config });
try {
  const existing = await payload.find({ collection: 'users', limit: 1 });
  if (existing.totalDocs) {
    console.log('CMS already has users; no account or password was changed.');
  } else {
    const email = process.env.LOCAL_CMS_ADMIN_EMAIL;
    const password = process.env.LOCAL_CMS_ADMIN_PASSWORD;
    if (!email || !password || password.length < 16) {
      throw new Error('Set LOCAL_CMS_ADMIN_EMAIL and LOCAL_CMS_ADMIN_PASSWORD (at least 16 characters), or use pnpm dev:local.');
    }
    await payload.create({ collection: 'users', data: { email, password } });
    console.log(`Created local CMS admin: ${email}\nPassword: ${password}\nCredentials are in cms/.env.local unless supplied through your environment. Keep them local.`);
  }
} finally {
  await payload.destroy();
}
// Payload may retain background handles after its adapter closes.
process.exit(0);
