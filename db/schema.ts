import {
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const recipes = pgTable(
  'recipes',
  {
    id: serial().primaryKey(),
    title: text().notNull(),
    note: text().notNull().default(''),
    mealType: text('meal_type').notNull(),
    cuisine: text().notNull().default(''),
    prepMinutes: integer('prep_minutes').notNull(),
    servings: integer().notNull(),
    ingredients: jsonb().$type<string[]>().notNull(),
    steps: jsonb().$type<string[]>().notNull().default([]),
    tags: jsonb().$type<string[]>().notNull().default([]),
    videoUrl: text('video_url').notNull().default(''),
    imagePath: text('image_path').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('recipes_created_at_idx').on(table.createdAt)],
)
