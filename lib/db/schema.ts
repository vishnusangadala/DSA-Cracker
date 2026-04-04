import { pgTable, serial, text, integer, decimal, timestamp, uuid, varchar, unique, boolean } from 'drizzle-orm/pg-core';

export const groups = pgTable('groups', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  problemCount: integer('problem_count').default(0),
  difficultyFocus: text('difficulty_focus'),
  displayOrder: integer('display_order').notNull(),
  icon: text('icon'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const problems = pgTable('problems', {
  id: serial('id').primaryKey(),
  lcNumber: integer('lc_number').notNull(),
  name: text('name').notNull(),
  difficulty: varchar('difficulty', { length: 10 }).notNull(),
  acceptanceRate: decimal('acceptance_rate', { precision: 5, scale: 2 }),
  keyInsight: text('key_insight'),
  priority: varchar('priority', { length: 20 }),
  groupId: integer('group_id').references(() => groups.id),
  displayOrder: integer('display_order').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow(),
  lastActive: timestamp('last_active').defaultNow(),
});

export const userProgress = pgTable('user_progress', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  problemId: integer('problem_id').references(() => problems.id).notNull(),
  status: varchar('status', { length: 20 }).default('todo'),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (t) => ({
  uniq: unique().on(t.userId, t.problemId),
}));

export type Group = typeof groups.$inferSelect;
export type Problem = typeof problems.$inferSelect;
export type User = typeof users.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
