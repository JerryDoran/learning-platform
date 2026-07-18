import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm/_relations';
import {
  boolean,
  index,
  integer,
  json,
  pgTable,
  text,
  timestamp,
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

export const enrollments = pgTable('enrollments', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  courseId: text('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),
  completed: boolean('completed').default(false).notNull(),
  completedAt: timestamp('completed_at').defaultNow().notNull(),
});

export const courses = pgTable('courses', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: text('title').notNull(),
  description: text('description').notNull(),
  thumbnail: text('thumbnail'),
  duration: integer('duration').notNull(),
  points: integer('points').default(100).notNull(),
  createdAt: timestamp('created_at'),
  updatedAt: timestamp('updated_at'),
});

export const lessons = pgTable('lessons', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  title: text('title').notNull(),
  content: text('content').notNull(),
  videoUrl: text('video_url'),
  order: integer('order').notNull(),
  courseId: text('course_id')
    .notNull()
    .references(() => courses.id, { onDelete: 'cascade' }),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const progress = pgTable('progress', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  lessonId: text('lesson_id')
    .notNull()
    .references(() => lessons.id, { onDelete: 'cascade' }),
  completed: boolean('completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
});

// Set up the relationships between the tables: a user can have many achievements, enrollments
// and progress records
export const userRelation = relations(users, ({ many }) => ({
  achievements: many(userAchievements),
  enrollments: many(enrollments),
  progress: many(progress),
}));

// Progress table relations: links to one user and one lesson
export const progressRelation = relations(progress, ({ one }) => ({
  user: one(users, {
    fields: [progress.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [progress.lessonId],
    references: [lessons.id],
  }),
}));

// Lessons table relations: links to one course and many progress records
export const lessonRelation = relations(lessons, ({ one, many }) => ({
  course: one(courses, {
    fields: [lessons.courseId],
    references: [courses.id],
  }),
  progress: many(progress),
}));

// Enrollments table relations: links to one user and one course
export const enrollmentRelation = relations(enrollments, ({ one }) => ({
  user: one(users, {
    fields: [enrollments.userId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [enrollments.courseId],
    references: [courses.id],
  }),
}));

// Courses table relations: links to many lessons and many enrollments
export const courseRelation = relations(courses, ({ many }) => ({
  lessons: many(lessons),
  enrollments: many(enrollments),
}));

// Achievements table relations: links to many users
export const achievementsRelation = relations(achievements, ({ many }) => ({
  users: many(userAchievements),
}));

// UserAchievements table relations: links to one user and one achievement
export const userAchievementsRelation = relations(
  userAchievements,
  ({ one }) => ({
    user: one(users, {
      fields: [userAchievements.userId],
      references: [users.id],
    }),
    achievement: one(achievements, {
      fields: [userAchievements.achievementId],
      references: [achievements.id],
    }),
  })
);
