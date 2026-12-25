import {
  mealTypes,
  timeLimits,
  type MealType,
  type RecipeSummary,
  type TimeLimit,
} from './recipe-schema'

/** The home page keeps its filters in the URL, so a filtered view can be shared. */
export type RecipeFilters = {
  q?: string
  meal?: MealType
  time?: TimeLimit
  cuisine?: string
  tags?: string[]
}

function text(value: unknown) {
  if (typeof value === 'number') return String(value)
  return typeof value === 'string' && value.trim() ? value : undefined
}

/** Unknown or malformed values are dropped, so an old link still opens. */
export function parseFilters(search: Record<string, unknown>): RecipeFilters {
  const rawTags = Array.isArray(search.tags) ? search.tags : [search.tags]
  const tags = rawTags.map(text).filter((tag) => tag !== undefined)
  return {
    q: text(search.q),
    meal: mealTypes.find((meal) => meal === search.meal),
    time: timeLimits.find((limit) => limit === Number(search.time)),
    cuisine: text(search.cuisine),
    tags: tags.length > 0 ? [...new Set(tags)] : undefined,
  }
}

/** Lower-cases and strips accents, so "creme brulee" finds "crème brûlée". */
function fold(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ł', 'l')
    .replaceAll('ı', 'i')
}

export function filterRecipes(
  recipes: RecipeSummary[],
  filters: RecipeFilters,
) {
  const terms = fold(filters.q ?? '')
    .replaceAll('#', ' ')
    .split(/\s+/)
    .filter(Boolean)

  return recipes.filter((recipe) => {
    if (filters.meal && recipe.mealType !== filters.meal) return false
    if (filters.time && recipe.prepMinutes > filters.time) return false
    if (filters.cuisine && fold(recipe.cuisine) !== fold(filters.cuisine))
      return false
    if (filters.tags?.some((tag) => !recipe.tags.includes(tag))) return false
    if (terms.length === 0) return true

    const haystack = fold(
      [
        recipe.title,
        recipe.note,
        recipe.mealType,
        recipe.cuisine,
        ...recipe.tags,
        ...recipe.ingredients,
      ].join(' '),
    )
    return terms.every((term) => haystack.includes(term))
  })
}
