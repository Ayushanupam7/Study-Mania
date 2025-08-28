import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from '@shared/schema';

// Create SQLite database connection
const sqlite = new Database('sqlite.db');

// Create Drizzle instance
export const db = drizzle(sqlite, { schema });

// Function to initialize the database
export async function initializeDatabase() {
  try {
    console.log('Testing database connection...');
    
    // Test connection by executing a simple query
    sqlite.prepare('SELECT 1').get();
    
    console.log('Database connection successful.');
    
    // Import the main function from migrate.ts to initialize the database with default data
    const { main } = await import('./migrate');
    
    // Create or verify database data
    const result = await main();
    
    return result;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}