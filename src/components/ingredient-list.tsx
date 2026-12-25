import { RotateCcwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import type { Recipe } from '@/lib/recipe-schema'
import { useChecklist } from '@/lib/use-checklist'

/** Styled as a ruled index card: one red line under the heading, blue lines below. */
export function IngredientList({ recipe }: { recipe: Recipe }) {
  const { checked, toggle, clear } = useChecklist(recipe.id)
  // The position is part of the key because "salt" can be listed twice.
  const items = recipe.ingredients.map((text, index) => ({
    text,
    key: `${index}:${text}`,
  }))
  const done = items.filter((item) => checked.includes(item.key)).length

  return (
    <section
      aria-labelledby="ingredients"
      className="rounded-2xl bg-card pb-3 shadow-md shadow-primary/10"
    >
      <div className="flex min-h-18 items-center justify-between gap-3 border-b-2 border-tomato px-5 py-3 sm:px-6">
        <div>
          <h2 id="ingredients" className="font-display text-2xl text-primary">
            Ingredients
          </h2>
          <p role="status" className="text-sm">
            {done === 0
              ? `${items.length} for ${recipe.servings} ${recipe.servings === 1 ? 'serving' : 'servings'}`
              : `${done} of ${items.length} ready`}
          </p>
        </div>
        {done > 0 && (
          <Button variant="ghost" onClick={clear}>
            <RotateCcwIcon aria-hidden="true" />
            Untick all
          </Button>
        )}
      </div>
      <ul>
        {items.map((item) => {
          const isChecked = checked.includes(item.key)
          return (
            <li key={item.key} className="border-b last:border-b-0">
              <label className="flex cursor-pointer items-start gap-3.5 px-5 py-3 transition-colors hover:bg-accent/60 motion-reduce:transition-none sm:px-6">
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => toggle(item.key)}
                  className="mt-0.5 size-5"
                />
                <span
                  className={
                    isChecked
                      ? 'min-w-0 break-words text-muted-foreground line-through'
                      : 'min-w-0 break-words'
                  }
                >
                  {item.text}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
