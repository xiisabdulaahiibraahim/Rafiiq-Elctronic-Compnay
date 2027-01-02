/**
 * The database address. DATABASE_URL is used when it is set; the other names are the ones
 * Vercel fills in when Supabase is connected under Storage.
 */
export function databaseUrl(env = process.env) {
  const value = env.DATABASE_URL || env.POSTGRES_PRISMA_URL || env.POSTGRES_URL;
  if (!value) return '';
  const url = new URL(value);
  // Port 6543 is Supabase's transaction pooler, which needs these settings with Prisma.
  if (url.port === '6543') {
    url.searchParams.set('pgbouncer', 'true');
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '3');
  }
  return url.toString();
}

/** Migrations cannot run through the transaction pooler and need a session connection. */
export const migrationUrl = (env = process.env) =>
  env.DIRECT_URL || (env.DATABASE_URL ? '' : env.POSTGRES_URL_NON_POOLING) || databaseUrl(env).replace(':6543/', ':5432/');
