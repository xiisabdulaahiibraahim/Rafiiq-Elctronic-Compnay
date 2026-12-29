// Runs the development database described by DATABASE_URL. Data is kept in .data/postgres.
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { ensureDatabase, startPostgres } from './postgres.js';

const url = new URL(process.env.DATABASE_URL);
if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
  console.log('DATABASE_URL points to another computer, so no local database is started.');
  process.exit(0);
}
const port = Number(url.port || 5432);
const inUse = await new Promise((resolve) => {
  const socket = net.connect(port, '127.0.0.1');
  socket.once('connect', () => {
    socket.destroy();
    resolve(true);
  });
  socket.once('error', () => resolve(false));
});
if (inUse) {
  console.log(`Port ${port} is already in use. The database is probably running already, so you can continue.`);
  process.exit(0);
}

const postgres = await startPostgres({
  dir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.data/postgres'),
  port,
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  persistent: true,
});
await ensureDatabase(postgres, url.pathname.slice(1));
console.log(`PostgreSQL is running on port ${port}. Keep this window open; press Ctrl+C to stop.`);
