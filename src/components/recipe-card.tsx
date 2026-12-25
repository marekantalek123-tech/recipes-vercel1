import { Link } from '@tanstack/react-router'
import { ClockIcon, PlayIcon, UsersIcon } from 'lucide-react'
import { RecipePhoto } from '@/components/recipe-photo'
import { formatMinutes, type RecipeSummary } from '@/lib/recipe-schema'

export function RecipeCard({
  recipe,
  priority,
}: {
  recipe: RecipeSummary
  priority: boolean
}) {
  return (
    <article className="group relative flex flex-col gap-3">
      <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-secondary">
        <RecipePhoto
          recipe={recipe}
          priority={priority}
          sizes="(min-width: 1024px) 370px, (min-width: 640px) 45vw, 92vw"
          className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-yolk px-3 py-1 text-sm font-semibold text-yolk-foreground">
          <ClockIcon className="size-4" aria-hidden="true" />
          {formatMinutes(recipe.prepMinutes)}
        </span>
        {recipe.videoUrl && (
          <span className="absolute right-3 bottom-3 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
            <PlayIcon className="size-4 fill-current" aria-hidden="true" />
            <span className="sr-only">Has a video</span>
          </span>
        )}
      </div>
      <div className="space-y-1.5">
        <h2 className="font-display text-xl leading-tight break-words text-primary sm:text-[1.375rem]">
          <Link
            to="/recipes/$recipeId"
            params={{ recipeId: String(recipe.id) }}
            className="decoration-2 underline-offset-4 outline-none group-hover:underline after:absolute after:-inset-1.5 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-ring"
          >
            {recipe.title}
          </Link>
        </h2>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {recipe.cuisine && <span>{recipe.cuisine}</span>}
          <span className="flex items-center gap-1.5">
            <UsersIcon className="size-4" aria-hidden="true" />
            Serves {recipe.servings}
          </span>
        </p>
        {recipe.tags.length > 0 && (
          <p className="flex flex-wrap gap-x-2.5 text-sm text-muted-foreground">
            {recipe.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </p>
        )}
      </div>
    </article>
  )
}
