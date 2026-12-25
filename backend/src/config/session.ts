import session from 'express-session';
import dotenv from 'dotenv';
import path from 'path';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const MySQLStoreFactory = require('express-mysql-session');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MySQLStore = MySQLStoreFactory(session as any);

const dbOptions = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'ecycle_db',
  ssl: { rejectUnauthorized: false },
  createDatabaseTable: false, // We already created the sessions table in schema.sql
  schema: {
    tableName: 'sessions',
    columnNames: {
      session_id: 'session_id',
      expires: 'expires',
      data: 'data',
    },
  },
};

export const sessionStore = new MySQLStore(dbOptions);
sessionStore.on('error', (err: unknown) => {
  console.error('SessionStore Error:', err);
});

export const sessionMiddleware = session({
  name: 'ecycle_sid',
  secret: process.env.SESSION_SECRET || 'ecycle_secure_session_secret_2026',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  },
});
