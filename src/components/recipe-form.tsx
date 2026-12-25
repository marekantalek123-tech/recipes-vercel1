import { useState } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { MinusIcon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ToggleChip } from '@/components/toggle-chip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  coreTags,
  cuisineSuggestions,
  mealLabels,
  mealTypes,
  normalizeTag,
  parseLines,
  recipeInput,
  type MealType,
  type Recipe,
  type RecipeInput,
} from '@/lib/recipe-schema'
import { createRecipe, updateRecipe } from '@/lib/recipes.functions'

type FieldName = keyof RecipeInput
type Errors = Partial<Record<FieldName, string>>

const timePresets = [10, 15, 30, 45, 60]
const maxServings = 50

function withProtocol(link: string) {
  const trimmed = link.trim()
  return !trimmed || /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
}

function initialValues(recipe?: Recipe) {
  return {
    title: recipe?.title ?? '',
    note: recipe?.note ?? '',
    mealType: recipe?.mealType ?? ('dinner' as MealType),
    cuisine: recipe?.cuisine ?? '',
    prepMinutes: String(recipe?.prepMinutes ?? 30),
    servings: recipe?.servings ?? 2,
    ingredients: recipe?.ingredients.join('\n') ?? '',
    steps: recipe?.steps.join('\n') ?? '',
    tags: recipe?.tags ?? [],
    newTag: '',
    videoUrl: recipe?.videoUrl ?? '',
  }
}

/** Creates a recipe, or edits the one passed in. */
export function RecipeForm({ recipe }: { recipe?: Recipe }) {
  const router = useRouter()
  const navigate = useNavigate()
  const [values, setValues] = useState(() => initialValues(recipe))
  const [errors, setErrors] = useState<Errors>({})
  const [saveFailed, setSaveFailed] = useState(false)
  const [saving, setSaving] = useState(false)

  function update(change: Partial<typeof values>) {
    setValues((current) => ({ ...current, ...change }))
    setErrors((current) => {
      const next = { ...current }
      for (const field of Object.keys(change)) delete next[field as FieldName]
      return next
    })
  }

  function tagsWithTyped() {
    const typed = values.newTag.split(',').map(normalizeTag).filter(Boolean)
    return [...new Set([...values.tags, ...typed])]
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (saving) return
    setSaveFailed(false)

    const result = recipeInput.safeParse({
      title: values.title,
      note: values.note,
      mealType: values.mealType,
      cuisine: values.cuisine,
      prepMinutes: values.prepMinutes ? Number(values.prepMinutes) : NaN,
      servings: values.servings,
      ingredients: parseLines(values.ingredients),
      steps: parseLines(values.steps),
      tags: tagsWithTyped(),
      videoUrl: withProtocol(values.videoUrl),
    })

    if (!result.success) {
      const found: Errors = {}
      for (const issue of result.error.issues) {
        found[issue.path[0] as FieldName] ??= issue.message
      }
      setErrors(found)
      document.getElementById(`recipe-${Object.keys(found)[0]}`)?.focus()
      return
    }

    setSaving(true)
    try {
      const { id } = recipe
        ? await updateRecipe({ data: { id: recipe.id, recipe: result.data } })
        : await createRecipe({ data: result.data })
      // Drop cached pages so the list and the recipe both load the new version.
      router.clearCache()
      await navigate({
        to: '/recipes/$recipeId',
        params: { recipeId: String(id) },
        replace: true,
      })
      toast.success(recipe ? 'Changes saved' : 'Recipe saved')
    } catch {
      setSaveFailed(true)
      setSaving(false)
    }
  }

  /** Links an input to its error or hint text for screen readers. */
  function describe(field: FieldName) {
    return {
      id: `recipe-${field}`,
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': `recipe-${field}-help`,
    }
  }

  const ingredientCount = parseLines(values.ingredients).length
  const stepCount = parseLines(values.steps).length
  const tagChoices = [...new Set([...coreTags, ...values.tags])]

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate>
      <div className="grid gap-x-12 gap-y-7 rounded-2xl border-2 border-primary bg-card p-4 sm:p-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-7">
          <Field name="title" label="Name" error={errors.title}>
            <Input
              {...describe('title')}
              required
              autoFocus={!recipe}
              autoComplete="off"
              value={values.title}
              onChange={(event) => update({ title: event.target.value })}
              placeholder="Lemon chicken with potatoes"
              className="h-13 text-lg md:text-lg"
            />
          </Field>

          <Field
            name="ingredients"
            label="Ingredients"
            error={errors.ingredients}
            hint={
              ingredientCount > 0
                ? `${ingredientCount} ${ingredientCount === 1 ? 'ingredient' : 'ingredients'}`
                : 'One per line. Pasted lists work, bullets and all.'
            }
          >
            <Textarea
              {...describe('ingredients')}
              required
              value={values.ingredients}
              onChange={(event) => update({ ingredients: event.target.value })}
              placeholder={'6 chicken thighs\n800 g small potatoes\n2 lemons'}
              className="min-h-44 leading-relaxed md:text-base"
            />
          </Field>

          <Field
            name="steps"
            label="Steps"
            optional
            error={errors.steps}
            hint={
              stepCount > 0
                ? `${stepCount} ${stepCount === 1 ? 'step' : 'steps'}`
                : 'One per line. They’re numbered for you.'
            }
          >
            <Textarea
              {...describe('steps')}
              value={values.steps}
              onChange={(event) => update({ steps: event.target.value })}
              placeholder={
                'Heat the oven to 200°C.\nToss everything with oil and salt.\nRoast for 45 minutes.'
              }
              className="min-h-44 leading-relaxed md:text-base"
            />
          </Field>

          <Field
            name="videoUrl"
            label="Video link"
            optional
            error={errors.videoUrl}
            hint="YouTube and TikTok videos play on the recipe page."
          >
            <Input
              {...describe('videoUrl')}
              type="url"
              inputMode="url"
              autoComplete="off"
              value={values.videoUrl}
              onChange={(event) => update({ videoUrl: event.target.value })}
              placeholder="https://www.tiktok.com/@cook/video/…"
              className="h-11"
            />
          </Field>
        </div>

        <div className="space-y-7">
          <div role="group" aria-labelledby="meal-label">
            <p id="meal-label" className="mb-2.5 text-sm font-semibold">
              Meal
            </p>
            <div className="flex flex-wrap gap-2">
              {mealTypes.map((meal) => (
                <ToggleChip
                  key={meal}
                  pressed={values.mealType === meal}
                  onClick={() => update({ mealType: meal })}
                >
                  {meal === 'dessert' ? 'Dessert' : mealLabels[meal]}
                </ToggleChip>
              ))}
            </div>
          </div>

          <Field
            name="prepMinutes"
            label="Prep time in minutes"
            error={errors.prepMinutes}
          >
            <div className="flex flex-wrap gap-2">
              <Input
                {...describe('prepMinutes')}
                type="number"
                inputMode="numeric"
                min={1}
                max={1440}
                value={values.prepMinutes}
                onChange={(event) =>
                  update({ prepMinutes: event.target.value })
                }
                className="h-10 w-20"
              />
              {timePresets.map((minutes) => (
                <ToggleChip
                  key={minutes}
                  aria-label={`${minutes} minutes`}
                  pressed={values.prepMinutes === String(minutes)}
                  onClick={() => update({ prepMinutes: String(minutes) })}
                >
                  {minutes}
                </ToggleChip>
              ))}
            </div>
          </Field>

          <div role="group" aria-labelledby="servings-label">
            <p id="servings-label" className="mb-2.5 text-sm font-semibold">
              Servings
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label="One serving fewer"
                disabled={values.servings <= 1}
                onClick={() => update({ servings: values.servings - 1 })}
              >
                <MinusIcon aria-hidden="true" />
              </Button>
              <output className="w-12 text-center font-display text-2xl text-primary">
                {values.servings}
              </output>
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-label="One serving more"
                disabled={values.servings >= maxServings}
                onClick={() => update({ servings: values.servings + 1 })}
              >
                <PlusIcon aria-hidden="true" />
              </Button>
            </div>
          </div>

          <Field name="cuisine" label="Cuisine" optional error={errors.cuisine}>
            <Input
              {...describe('cuisine')}
              list="cuisine-suggestions"
              autoComplete="off"
              value={values.cuisine}
              onChange={(event) => update({ cuisine: event.target.value })}
              placeholder="Start typing, e.g. Greek"
              className="h-11"
            />
            <datalist id="cuisine-suggestions">
              {cuisineSuggestions.map((cuisine) => (
                <option key={cuisine} value={cuisine} />
              ))}
            </datalist>
          </Field>

          <Field name="tags" label="Tags" optional error={errors.tags}>
            <div className="mb-2.5 flex flex-wrap gap-2">
              {tagChoices.map((tag) => {
                const active = values.tags.includes(tag)
                return (
                  <ToggleChip
                    key={tag}
                    pressed={active}
                    onClick={() =>
                      update({
                        tags: active
                          ? values.tags.filter((current) => current !== tag)
                          : [...values.tags, tag],
                      })
                    }
                  >
                    #{tag}
                  </ToggleChip>
                )
              })}
            </div>
            <div className="flex gap-2">
              <Input
                {...describe('tags')}
                autoComplete="off"
                value={values.newTag}
                onChange={(event) => update({ newTag: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing)
                    return
                  event.preventDefault()
                  update({ tags: tagsWithTyped(), newTag: '' })
                }}
                placeholder="Your own tag"
                className="h-11"
              />
              <Button
                type="button"
                variant="outline"
                className="h-11"
                disabled={!values.newTag.trim()}
                onClick={() => update({ tags: tagsWithTyped(), newTag: '' })}
              >
                Add tag
              </Button>
            </div>
          </Field>

          <Field name="note" label="Note" optional error={errors.note}>
            <Textarea
              {...describe('note')}
              value={values.note}
              onChange={(event) => update({ note: event.target.value })}
              placeholder="Where it’s from, what to watch out for"
              className="min-h-20 md:text-base"
            />
          </Field>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 mt-4 flex flex-wrap items-center gap-3 bg-background/95 px-4 py-4 sm:mx-0 sm:px-0">
        <Button
          type="submit"
          disabled={saving}
          className="h-12 bg-yolk px-7 text-base font-semibold text-yolk-foreground hover:bg-yolk/85"
        >
          {saving ? 'Saving…' : recipe ? 'Save changes' : 'Save recipe'}
        </Button>
        {saveFailed && (
          <p role="alert" className="font-medium text-destructive">
            The recipe wasn’t saved. Check your connection and try again.
          </p>
        )}
      </div>
    </form>
  )
}

function Field({
  name,
  label,
  optional = false,
  error,
  hint,
  children,
}: {
  name: FieldName
  label: string
  optional?: boolean
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <Label htmlFor={`recipe-${name}`} className="mb-2.5 font-semibold">
        {label}
        {optional && (
          <span className="font-normal text-muted-foreground">optional</span>
        )}
      </Label>
      {children}
      <p
        id={`recipe-${name}-help`}
        className={
          error
            ? 'mt-2 text-sm font-medium text-destructive'
            : 'mt-2 text-sm text-muted-foreground empty:hidden'
        }
      >
        {error ?? hint}
      </p>
    </div>
  )
}
