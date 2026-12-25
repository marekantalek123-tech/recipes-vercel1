import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  ClockIcon,
  PencilIcon,
  PlayIcon,
  UsersIcon,
} from 'lucide-react'
import { DeleteRecipe } from '@/components/delete-recipe'
import { IngredientList } from '@/components/ingredient-list'
import { RecipePhoto } from '@/components/recipe-photo'
import { RecipeVideo } from '@/components/recipe-video'
import { Button } from '@/components/ui/button'
import { loadRecipe } from '@/lib/load-recipe'
import { formatMinutes, mealLabels } from '@/lib/recipe-schema'

export const Route = createFileRoute('/recipes/$recipeId')({
  loader: ({ params }) => loadRecipe(params.recipeId),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} | Second Helping` },
          {
            name: 'description',
            content: loaderData.note || `How to make ${loaderData.title}.`,
          },
        ]
      : [],
  }),
  component: RecipePage,
})

function RecipePage() {
  const recipe = Route.useLoaderData()

  return (
    <main
      key={recipe.id}
      className="mx-auto max-w-content px-4 pt-6 pb-20 sm:px-6"
    >
      <Button variant="ghost" size="lg" asChild className="-ml-3">
        <Link to="/">
          <ArrowLeftIcon aria-hidden="true" />
          All recipes
        </Link>
      </Button>

      <div className="mt-3 grid items-center gap-8 md:grid-cols-2 lg:gap-14">
        <div className="space-y-5 max-md:order-last">
          <h1 className="font-display text-4xl leading-none text-balance break-words text-primary sm:text-5xl lg:text-6xl">
            {recipe.title}
          </h1>
          {recipe.note && (
            <p className="max-w-reading text-lg leading-relaxed whitespace-pre-line">
              {recipe.note}
            </p>
          )}
          <ul className="flex flex-wrap gap-2 font-semibold">
            <li className="flex items-center gap-2 rounded-full bg-yolk px-4 py-2 text-yolk-foreground">
              <ClockIcon className="size-5" aria-hidden="true" />
              {formatMinutes(recipe.prepMinutes)}
            </li>
            <li className="flex items-center gap-2 rounded-full bg-card px-4 py-2">
              <UsersIcon className="size-5" aria-hidden="true" />
              Serves {recipe.servings}
            </li>
            <li>
              <Link
                to="/"
                search={{ meal: recipe.mealType }}
                className="block rounded-full bg-card px-4 py-2 underline-offset-4 hover:underline"
              >
                {mealLabels[recipe.mealType]}
              </Link>
            </li>
            {recipe.cuisine && (
              <li>
                <Link
                  to="/"
                  search={{ cuisine: recipe.cuisine }}
                  className="block rounded-full bg-card px-4 py-2 underline-offset-4 hover:underline"
                >
                  {recipe.cuisine}
                </Link>
              </li>
            )}
          </ul>
          {recipe.tags.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {recipe.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    to="/"
                    search={{ tags: [tag] }}
                    className="block py-1 font-medium text-primary underline-offset-4 hover:underline"
                  >
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {recipe.videoUrl && (
              <Button size="lg" asChild>
                <Link
                  to="/recipes/$recipeId"
                  params={{ recipeId: String(recipe.id) }}
                  hash="video"
                >
                  <PlayIcon className="fill-current" aria-hidden="true" />
                  Watch the video
                </Link>
              </Button>
            )}
            <Button variant="outline" size="lg" asChild>
              <Link
                to="/recipes/$recipeId/edit"
                params={{ recipeId: String(recipe.id) }}
              >
                <PencilIcon aria-hidden="true" />
                Edit
              </Link>
            </Button>
            <DeleteRecipe recipe={recipe} />
          </div>
        </div>
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-secondary">
          <RecipePhoto
            recipe={recipe}
            priority
            sizes="(min-width: 1216px) 560px, (min-width: 768px) 46vw, 92vw"
          />
        </div>
      </div>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className="lg:sticky lg:top-6">
          <IngredientList recipe={recipe} />
        </div>
        <div className="space-y-14">
          <section aria-labelledby="method">
            <h2
              id="method"
              className="mb-6 font-display text-2xl text-primary sm:text-3xl"
            >
              Method
            </h2>
            {recipe.steps.length > 0 ? (
              <ol className="space-y-7">
                {recipe.steps.map((step, index) => (
                  <li key={index} className="flex gap-5 sm:gap-7">
                    <span
                      aria-hidden="true"
                      className="w-9 shrink-0 text-center font-display text-4xl leading-none text-primary sm:w-11 sm:text-5xl"
                    >
                      {index + 1}
                    </span>
                    <p className="max-w-reading min-w-0 pt-0.5 text-lg leading-relaxed break-words">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-lg">
                {recipe.videoUrl
                  ? 'No steps written down. Follow the video below.'
                  : 'No steps written down yet. Edit the recipe to add them.'}
              </p>
            )}
          </section>
          <RecipeVideo recipe={recipe} />
        </div>
      </div>
    </main>
  )
}
