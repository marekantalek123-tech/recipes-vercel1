import { createFileRoute } from '@tanstack/react-router'
import { RecipeForm } from '@/components/recipe-form'

export const Route = createFileRoute('/new')({
  head: () => ({ meta: [{ title: 'Add a recipe | Second Helping' }] }),
  component: NewRecipePage,
})

function NewRecipePage() {
  return (
    <main className="mx-auto max-w-content px-4 pt-10 pb-16 sm:px-6">
      <h1 className="font-display text-4xl leading-none text-primary sm:text-5xl">
        Add a recipe
      </h1>
      <p className="mt-3 mb-8 text-lg">
        A name and the ingredients are enough to save it. Fill in the rest
        whenever you like.
      </p>
      <RecipeForm />
    </main>
  )
}
