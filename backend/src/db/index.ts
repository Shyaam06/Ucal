import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "../config";
import * as schema from "./schema";
import { seedHrData } from "./seed";

if (!config.databaseUrl || !/^postgres(ql)?:\/\//i.test(config.databaseUrl)) {
  throw new Error(
    "DATABASE_URL must be a valid PostgreSQL connection string (e.g., from Neon)."
  );
}

export const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseUrl.includes("localhost")
    ? undefined
    : { rejectUnauthorized: true },
  max: 10,
});

export const db = drizzle(pool, { schema });

export async function initializeDatabase(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      google_id TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      avatar_url TEXT,
      provider TEXT NOT NULL DEFAULT 'google',
      created_at TIMESTAMPTZ NOT NULL,
      last_login_at TIMESTAMPTZ NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_monthly_headcount (
      id SERIAL PRIMARY KEY,
      month TEXT NOT NULL UNIQUE,
      month_index INTEGER NOT NULL,
      mm1 INTEGER NOT NULL,
      mm2 INTEGER NOT NULL,
      bawal INTEGER NOT NULL,
      mahindra_city INTEGER NOT NULL,
      corporate_sem INTEGER NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_hiring_exits (
      id SERIAL PRIMARY KEY,
      location TEXT NOT NULL UNIQUE,
      joiners INTEGER NOT NULL,
      leavers INTEGER NOT NULL,
      permanent_count INTEGER NOT NULL,
      temporary_count INTEGER NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_absenteeism (
      id SERIAL PRIMARY KEY,
      month TEXT NOT NULL UNIQUE,
      month_index INTEGER NOT NULL,
      mm2_rate REAL NOT NULL,
      bawal_rate REAL NOT NULL,
      mm2_target REAL NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_diversity (
      id SERIAL PRIMARY KEY,
      location TEXT NOT NULL UNIQUE,
      permanent_total INTEGER NOT NULL,
      women_count INTEGER NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_departments (
      id SERIAL PRIMARY KEY,
      department TEXT NOT NULL UNIQUE,
      headcount INTEGER NOT NULL,
      new_positions INTEGER NOT NULL,
      replacements INTEGER NOT NULL,
      leavers INTEGER NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_exit_reasons (
      id SERIAL PRIMARY KEY,
      reason TEXT NOT NULL UNIQUE,
      count INTEGER NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_cost_summary (
      id SERIAL PRIMARY KEY,
      category TEXT NOT NULL UNIQUE,
      annual_cost_lakhs REAL NOT NULL,
      budget_lakhs REAL NOT NULL,
      note TEXT NOT NULL
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_observations (
      id SERIAL PRIMARY KEY,
      sort_order INTEGER NOT NULL UNIQUE,
      text TEXT NOT NULL,
      highlight TEXT
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hr_data_quality_checks (
      id SERIAL PRIMARY KEY,
      source TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      records_checked INTEGER NOT NULL,
      note TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  await seedHrData();
}
