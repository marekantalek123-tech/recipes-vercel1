import { createServerFn } from '@tanstack/react-start'
import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '../../db'
import { recipes } from '../../db/schema'
import { recipeInput, type Recipe, type RecipeSummary } from './recipe-schema'

const recipeId = z.object({ id: z.number().int().positive() })

const summaryColumns = {
  id: recipes.id,
  title: recipes.title,
  note: recipes.note,
  mealType: recipes.mealType,
  cuisine: recipes.cuisine,
  prepMinutes: recipes.prepMinutes,
  servings: recipes.servings,
  ingredients: recipes.ingredients,
  tags: recipes.tags,
  videoUrl: recipes.videoUrl,
  imagePath: recipes.imagePath,
}

// The meal_type column is plain text. Every write goes through `recipeInput`,
// which is what makes the casts to Recipe below safe.

export const listRecipes = createServerFn({ method: 'GET' }).handler(
  async () => {
    const rows = await db
      .select(summaryColumns)
      .from(recipes)
      .orderBy(desc(recipes.createdAt), desc(recipes.id))
    return rows as RecipeSummary[]
  },
)

export const getRecipe = createServerFn({ method: 'GET' })
  .validator(recipeId)
  .handler(async ({ data }) => {
    const [row] = await db
      .select({ ...summaryColumns, steps: recipes.steps })
      .from(recipes)
      .where(eq(recipes.id, data.id))
    return (row as Recipe | undefined) ?? null
  })

export const createRecipe = createServerFn({ method: 'POST' })
  .validator(recipeInput)
  .handler(async ({ data }) => {
    const [row] = await db
      .insert(recipes)
      .values(data)
      .returning({ id: recipes.id })
    return row
  })

export const updateRecipe = createServerFn({ method: 'POST' })
  .validator(recipeId.extend({ recipe: recipeInput }))
  .handler(async ({ data }) => {
    const [row] = await db
      .update(recipes)
      .set(data.recipe)
      .where(eq(recipes.id, data.id))
      .returning({ id: recipes.id })
    if (!row) throw new Error('Recipe not found')
    return row
  })

export const deleteRecipe = createServerFn({ method: 'POST' })
  .validator(recipeId)
  .handler(async ({ data }) => {
    await db.delete(recipes).where(eq(recipes.id, data.id))
  })
