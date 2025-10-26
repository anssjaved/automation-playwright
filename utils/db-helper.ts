import { Pool, QueryResult, PoolClient } from 'pg';
import { dbConfig, getConnectionString } from '../config/database.config';

// Create a singleton pool instance
let pool: Pool | null = null;

/**
 * Get or create database connection pool
 * @returns PostgreSQL connection pool
 */
export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: getConnectionString() });
    
    // Handle pool errors
    pool.on('error', (err: Error) => {
      console.error('Unexpected error on idle database client', err);
    });
  }
  return pool;
}

/**
 * Execute a SQL query
 * @param query - SQL query string
 * @param params - Query parameters
 * @returns Query result
 */
export async function executeQuery<T = any>(
  query: string, 
  params: any[] = []
): Promise<QueryResult<T>> {
  const dbPool = getPool();
  try {
    const result = await dbPool.query<T>(query, params);
    return result;
  } catch (error) {
    const err = error as Error;
    console.error('Query execution error:', err.message);
    throw error;
  }
}

/**
 * Execute multiple queries in a transaction
 * @param callback - Function containing queries to execute
 * @returns Transaction result
 */
export async function executeTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const dbPool = getPool();
  const client = await dbPool.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    const err = error as Error;
    console.error('Transaction error:', err.message);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Test database connection
 * @returns Connection status
 */
export async function testConnection(): Promise<boolean> {
  try {
    const result = await executeQuery<{ now: Date }>('SELECT NOW()');
    console.log('✓ Database connection successful');
    console.log('Server time:', result.rows[0].now);
    return true;
  } catch (error) {
    const err = error as Error;
    console.error('✗ Database connection failed:', err.message);
    return false;
  }
}

/**
 * Close all database connections
 * Call this during cleanup or test teardown
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('✓ Database pool closed');
  }
}

/**
 * Clean up test data (useful for test cleanup)
 * @param tableName - Name of table to clean
 */
export async function cleanupTable(tableName: string): Promise<void> {
  try {
    await executeQuery(`DELETE FROM ${tableName}`);
    console.log(`✓ Cleaned up table: ${tableName}`);
  } catch (error) {
    const err = error as Error;
    console.error(`Error cleaning table ${tableName}:`, err.message);
    throw error;
  }
}