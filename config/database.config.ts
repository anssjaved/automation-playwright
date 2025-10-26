import dotenv from 'dotenv';

dotenv.config();

export const dbConfig = {
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:mypassword@localhost:5432/exercises',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export const getConnectionString = (): string => {
  const connectionString = process.env.DATABASE_URL;
  
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not defined');
  }
  
  return connectionString;
};