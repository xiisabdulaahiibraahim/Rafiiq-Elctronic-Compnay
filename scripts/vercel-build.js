// Build step on Vercel: the website, the Prisma client, and (for the live site) the database.
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { databaseUrl, migrationUrl } from '../server/src/utils/databaseUrl.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (folder, args, env = {}) => {
  const { status } = spawnSync(process.execPath, args, {
    cwd: path.join(root, folder),
    env: { ...process.env, ...env },
    stdio: 'inherit',
  });
  if (status !== 0) process.exit(1);
};

run('client', ['node_modules/vite/bin/vite.js', 'build']);
run('server', ['node_modules/prisma/build/index.js', 'generate']);

// The server fills in index.html itself, so only the other files are published as they are.
const dist = path.join(root, 'client/dist');
const output = path.join(root, '.vercel-static');
fs.rmSync(output, { recursive: true, force: true });
fs.cpSync(dist, output, { recursive: true });
fs.rmSync(path.join(output, 'index.html'));

if (process.env.VERCEL_ENV !== 'production') {
  console.log('Not the live site: the database is left as it is.');
} else if (!databaseUrl()) {
  console.warn('\nNO DATABASE YET. Connect Supabase to this project under Storage, then redeploy.\n');
} else {
  run('server', ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { DATABASE_URL: migrationUrl() });
  run('server', ['prisma/seed.js'], { DATABASE_URL: migrationUrl() });
}
