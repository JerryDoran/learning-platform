import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  json,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
  'users',
  {
    id: text('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    clerkId: text('clerk_id').notNull().unique(),
    email: text('email').notNull().unique(),
    name: text('name'),
    username: text('username').unique(),
    avatarUrl: text('avatar_url'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),

    points: integer('points').default(0).notNull(),
    level: integer('level').default(1).notNull(),
    currentStreak: integer('current_streak').default(0).notNull(),
    longestStreak: integer('longest_streak').default(0).notNull(),
    lastActive: timestamp('last_active'),
  },
  (table) => [
    index('clerk_id_idx').on(table.clerkId),
    index('email_idx').on(table.email),
    index('username_idx').on(table.username),
  ]
);
// (table) => ({
//   clerkIdIdx: uniqueIndex('clerk_id_idx').on(table.clerkId),
//   emailIdx: uniqueIndex('email_idx').on(table.email),
//   usernameIdx: uniqueIndex('username_idx').on(table.username),
// })

export const achievements = pgTable('achievements', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text('name').notNull().unique(),
  description: text('description').notNull(),
  icon: text('icon').notNull(),
  points: integer('points').default(50).notNull(),
  criteria: json('criteria').notNull(),
});

export const userAchievements = pgTable(
  'user_achievements',
  {
    id: text('id')
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    achievementId: text('achievement_id')
      .notNull()
      .references(() => achievements.id, { onDelete: 'cascade' }),
    earnedAt: timestamp('earned_at').defaultNow().notNull(),
  },
  (table) => [
    index('unique_user_achievement_idx').on(table.userId, table.achievementId),
  ]
);
