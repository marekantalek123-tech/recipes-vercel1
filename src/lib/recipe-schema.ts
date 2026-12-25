import { z } from 'zod'

export const mealTypes = ['breakfast', 'lunch', 'dinner', 'dessert'] as const
export type MealType = (typeof mealTypes)[number]

export const mealLabels: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  dessert: 'Desserts',
}

/** Always offered in the filters and the form, even before a recipe uses them. */
export const coreTags = ['quick', 'healthy', 'viral', 'budget', 'meatless']

/** Suggestions only: the cuisine field accepts anything. */
export const cuisineSuggestions = [
  'American',
  'Chinese',
  'French',
  'Greek',
  'Indian',
  'Italian',
  'Japanese',
  'Korean',
  'Mexican',
  'Middle Eastern',
  'Polish',
  'Spanish',
  'Thai',
  'Turkish',
  'Vietnamese',
]

export const timeLimits = [15, 30, 60] as const
export type TimeLimit = (typeof timeLimits)[number]

export function isHttpUrl(value: string) {
  try {
    const { protocol, hostname } = new URL(value)
    return /^https?:$/.test(protocol) && hostname.includes('.')
  } catch {
    return false
  }
}

export const recipeInput = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give the recipe a name.')
    .max(120, 'Keep the name under 120 characters.'),
  note: z.string().trim().max(280, 'Keep the note under 280 characters.'),
  mealType: z.enum(mealTypes),
  cuisine: z.string().trim().max(40, 'Keep the cuisine under 40 characters.'),
  prepMinutes: z
    .number('Enter the time in minutes.')
    .int('Enter whole minutes.')
    .min(1, 'Enter at least 1 minute.')
    .max(1440, 'Enter 1440 minutes (24 hours) or less.'),
  servings: z.number().int().min(1).max(50),
  ingredients: z
    .array(z.string().trim().min(1).max(300, 'One of these lines is too long.'))
    .min(1, 'Add at least one ingredient.')
    .max(100, 'Keep it to 100 ingredients.'),
  steps: z
    .array(
      z.string().trim().min(1).max(2000, 'One of these steps is too long.'),
    )
    .max(60, 'Keep it to 60 steps.'),
  tags: z
    .array(z.string().regex(/^[\p{L}\p{N}-]{1,30}$/u))
    .max(10, 'Keep it to 10 tags.'),
  videoUrl: z
    .string()
    .trim()
    .max(500, 'That link is too long.')
    .refine(
      (value) => value === '' || isHttpUrl(value),
      'Enter a full link, such as https://www.youtube.com/watch?v=…',
    ),
})

export type RecipeInput = z.infer<typeof recipeInput>

export type Recipe = RecipeInput & { id: number; imagePath: string }
export type RecipeSummary = Omit<Recipe, 'steps'>

/** Turns a pasted list into clean lines, dropping bullets and "1." numbering. */
export function parseLines(text: string) {
  return text
    .split('\n')
    .map((line) =>
      line
        .trim()
        .replace(/^(?:[-*]\s+|[•▢☐]\s*|\d{1,2}[.)]\s+)/u, '')
        .trim(),
    )
    .filter(Boolean)
}

/** "#Meal Prep" becomes "meal-prep". */
export function normalizeTag(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .slice(0, 30)
}

export function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
