import fs from 'fs';
import path from 'path';
import EmbeddedPostgres from 'embedded-postgres';

/** Starts a PostgreSQL server that needs no separate installation. */
export async function startPostgres({ dir, port, user, password, persistent }) {
  const postgres = new EmbeddedPostgres({
    databaseDir: dir,
    port,
    user,
    password,
    persistent,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    onLog: () => {},
    onError: (message) => message && !/LOG:|HINT:/.test(String(message)) && console.error(String(message)),
  });
  if (!fs.existsSync(path.join(dir, 'PG_VERSION'))) await postgres.initialise();
  await postgres.start();
  return postgres;
}

export async function ensureDatabase(postgres, name) {
  const client = postgres.getPgClient();
  await client.connect();
  const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  await client.end();
  if (!rowCount) await postgres.createDatabase(name);
}
