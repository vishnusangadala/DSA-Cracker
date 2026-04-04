import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import { SEED_GROUPS, SEED_PROBLEMS } from './seed-data';
dotenv.config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL!);

async function seed() {
  console.log('Seeding groups...');

  for (const group of SEED_GROUPS) {
    await sql`
      INSERT INTO groups (name, slug, problem_count, difficulty_focus, display_order, icon)
      VALUES (${group.name}, ${group.slug}, ${group.problemCount}, ${group.difficultyFocus}, ${group.displayOrder}, ${group.icon})
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        problem_count = EXCLUDED.problem_count,
        difficulty_focus = EXCLUDED.difficulty_focus,
        display_order = EXCLUDED.display_order,
        icon = EXCLUDED.icon
    `;
  }

  console.log(`Seeded ${SEED_GROUPS.length} groups`);
  console.log('Seeding problems...');

  const groupRows = await sql`SELECT id, slug FROM groups`;
  const groupMap: Record<string, number> = {};
  for (const row of groupRows) {
    groupMap[row.slug] = row.id;
  }

  let count = 0;
  for (const p of SEED_PROBLEMS) {
    const groupId = groupMap[p.groupSlug];
    if (!groupId) {
      console.warn(`Unknown group slug: ${p.groupSlug}`);
      continue;
    }
    await sql`
      INSERT INTO problems (lc_number, name, difficulty, acceptance_rate, key_insight, priority, group_id, display_order)
      VALUES (${p.lcNumber}, ${p.name}, ${p.difficulty}, ${p.acceptanceRate ? parseFloat(p.acceptanceRate) : null}, ${p.keyInsight}, ${p.priority}, ${groupId}, ${p.displayOrder})
      ON CONFLICT DO NOTHING
    `;
    count++;
  }

  console.log(`Seeded ${count} problems`);
  console.log('Done!');
}

seed().catch(console.error);
