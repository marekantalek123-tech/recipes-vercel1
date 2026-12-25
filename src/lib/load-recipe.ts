import { notFound } from '@tanstack/react-router'
import { getRecipe } from './recipes.functions'

/** Loader helper: any id that isn't a saved recipe shows the 404 page. */
export async function loadRecipe(recipeId: string) {
  if (!/^[1-9]\d{0,8}$/.test(recipeId)) throw notFound()
  const recipe = await getRecipe({ data: { id: Number(recipeId) } })
  if (!recipe) throw notFound()
  return recipe
}
