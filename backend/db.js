const { Pool } = require('pg');
require('dotenv').config();

const isCloud = Boolean(process.env.DATABASE_URL);

const pool = new Pool(
  isCloud
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        max: 10,
        idleTimeoutMillis: 30000
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || 'phantom_hive',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD
      }
);

module.exports = pool;
