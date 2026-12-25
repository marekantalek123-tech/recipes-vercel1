import { createFileRoute } from '@tanstack/react-router'
import { RecipeForm } from '@/components/recipe-form'
import { loadRecipe } from '@/lib/load-recipe'

export const Route = createFileRoute('/recipes/$recipeId_/edit')({
  loader: ({ params }) => loadRecipe(params.recipeId),
  head: () => ({ meta: [{ title: 'Edit recipe | Second Helping' }] }),
  component: EditRecipePage,
})

function EditRecipePage() {
  const recipe = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-content px-4 pt-10 pb-16 sm:px-6">
      <h1 className="mb-8 font-display text-4xl leading-none text-balance break-words text-primary sm:text-5xl">
        Edit {recipe.title}
      </h1>
      <RecipeForm key={recipe.id} recipe={recipe} />
    </main>
  )
}
