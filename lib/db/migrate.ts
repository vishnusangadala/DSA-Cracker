import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL!);

async function migrate() {
  console.log('Creating tables...');

  await sql`
    CREATE TABLE IF NOT EXISTS groups (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      problem_count INTEGER DEFAULT 0,
      difficulty_focus TEXT,
      display_order INTEGER NOT NULL,
      icon TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS problems (
      id SERIAL PRIMARY KEY,
      lc_number INTEGER NOT NULL,
      name TEXT NOT NULL,
      difficulty VARCHAR(10) NOT NULL,
      acceptance_rate DECIMAL(5,2),
      key_insight TEXT,
      priority VARCHAR(20),
      group_id INTEGER REFERENCES groups(id),
      display_order INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT NOW(),
      last_active TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS user_progress (
      id SERIAL PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      problem_id INTEGER NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
      status VARCHAR(20) DEFAULT 'todo',
      updated_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(user_id, problem_id)
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_problems_group_id ON problems(group_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_user_progress_problem_id ON user_progress(problem_id)
  `;

  console.log('Tables created successfully!');
}

migrate().catch(console.error);
