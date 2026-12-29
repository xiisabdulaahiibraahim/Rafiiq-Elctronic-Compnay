// Runs the API and browser tests at the same time, each with its own server and an
// empty temporary database. Your real database and .env values are never used.
import { spawn } from 'child_process';
import { once } from 'events';
import fs from 'fs/promises';
import net from 'net';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureDatabase, startPostgres } from '../scripts/postgres.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverDir = path.join(root, 'server');

const freePort = async () => {
  const probe = net.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  return port;
};
const run = async (args, options) => {
  const [code] = await once(spawn(process.execPath, args, { stdio: 'inherit', ...options }), 'exit');
  if (code) throw new Error(`Failed: node ${args.join(' ')}`);
};

const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'rafiiq-test-'));
const dbPort = await freePort();
const servers = [];
let postgres;

async function prepare(name) {
  const port = await freePort();
  const env = {
    ...process.env,
    NODE_ENV: 'production',
    DATABASE_URL: `postgresql://test:test@127.0.0.1:${dbPort}/${name}?schema=public&connection_limit=5&connect_timeout=30`,
    PORT: String(port),
    CLIENT_URL: `http://localhost:${port}`,
    JWT_SECRET: 'test-only-secret-'.repeat(3),
    CSRF_SECRET: 'test-only-other-'.repeat(3),
    TRUST_PROXY: '1',
    ADMIN_USERNAME: 'tester',
    ADMIN_PASSWORD: 'first-password-1',
  };
  await ensureDatabase(postgres, name);
  await run(['node_modules/prisma/build/index.js', 'migrate', 'deploy'], { cwd: serverDir, env, stdio: ['ignore', 'ignore', 'inherit'] });
  // Twice on purpose: seeding again must change nothing.
  await run(['prisma/seed.js'], { cwd: serverDir, env, stdio: ['ignore', 'ignore', 'inherit'] });
  await run(['prisma/seed.js'], { cwd: serverDir, env, stdio: ['ignore', 'ignore', 'inherit'] });
  const server = spawn(process.execPath, ['src/index.js'], { cwd: serverDir, env, stdio: ['ignore', 'pipe', 'inherit'] });
  servers.push(server);
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw new Error('The server did not start');
    }),
  ]);
  const ready = await fetch(`${env.CLIENT_URL}/api/public/content`);
  if (!ready.ok) throw new Error('The server cannot reach its database');
  return { ...process.env, TEST_URL: env.CLIENT_URL, TEST_SHOTS: process.env.TEST_SHOTS || '' };
}

let failed = true;
try {
  // Example: node tests/run.js browser --test-name-pattern=hero
  const [only, ...nodeArgs] = process.argv.slice(2);
  const suites = ['api', 'browser'].filter((name) => !only || name === only);
  // Finished before anything else starts, to keep memory use low.
  // TEST_SKIP_BUILD=1 reuses the last build; only right when the client did not change.
  if (!process.env.TEST_SKIP_BUILD) await run(['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'warn'], { cwd: path.join(root, 'client') });
  postgres = await startPostgres({ dir: path.join(dir, 'db'), port: dbPort, user: 'test', password: 'test', persistent: false });
  const results = await Promise.allSettled(
    suites.map(async (name) => run(['--test', ...nodeArgs, `tests/${name}.test.js`], { cwd: root, env: await prepare(name) }))
  );
  for (const result of results) if (result.status === 'rejected') console.error(result.reason.message);
  failed = results.some((r) => r.status === 'rejected');
} finally {
  await Promise.all(servers.map((server) => server.kill() && once(server, 'exit')));
  await postgres?.stop();
  await fs.rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
// Set here because the database package otherwise ends the process with code 0.
process.exit(failed ? 1 : 0);
