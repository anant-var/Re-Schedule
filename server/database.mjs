import pg from 'pg';

export function createDatabasePool(options = {}) {
  return new pg.Pool({
    ...(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : {
      host: '127.0.0.1',
      port: Number(process.env.POSTGRES_PORT ?? 55432),
      database: 're_schedule',
      user: 're_schedule',
      password: process.env.POSTGRES_PASSWORD ?? 're_schedule_local',
    }),
    connectionTimeoutMillis: 2000,
    max: 4,
    ...options,
  });
}
