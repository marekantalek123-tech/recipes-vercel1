import { useEffect, useRef } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { SearchIcon, XIcon } from 'lucide-react'
import { RecipeCard } from '@/components/recipe-card'
import { RecipeFilterBar } from '@/components/recipe-filter-bar'
import { cdnImage } from '@/components/recipe-photo'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  filterRecipes,
  parseFilters,
  type RecipeFilters,
} from '@/lib/recipe-filters'
import { coreTags, mealLabels, mealTypes } from '@/lib/recipe-schema'
import { listRecipes } from '@/lib/recipes.functions'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  validateSearch: parseFilters,
  loader: () => listRecipes(),
  // Typing in the search box updates the URL; this stops each keystroke refetching.
  staleTime: 30_000,
  pendingComponent: HomePending,
  component: Home,
})

function Home() {
  const recipes = Route.useLoaderData()
  const filters = Route.useSearch()
  const navigate = Route.useNavigate()
  const searchInput = useRef<HTMLInputElement>(null)

  const { q = '' } = filters
  // The input is uncontrolled so typing never waits for the router. This keeps
  // it in step when the query changes elsewhere, such as the logo link.
  useEffect(() => {
    const input = searchInput.current
    if (input && document.activeElement !== input) input.value = q
  }, [q])

  function updateFilters(change: Partial<RecipeFilters>) {
    void navigate({
      search: (previous) => ({ ...previous, ...change }),
      replace: true,
      resetScroll: false,
    })
  }

  function clearFilters() {
    if (searchInput.current) searchInput.current.value = ''
    void navigate({ search: {}, replace: true, resetScroll: false })
  }

  const visible = filterRecipes(recipes, filters)
  const inAnyMeal = filterRecipes(recipes, { ...filters, meal: undefined })
  const hasFilters = Object.values(filters).some((value) => value !== undefined)

  const cuisines = [
    ...new Set(
      [filters.cuisine, ...recipes.map((recipe) => recipe.cuisine)].filter(
        (cuisine): cuisine is string => Boolean(cuisine),
      ),
    ),
  ].sort((a, b) => a.localeCompare(b, 'en'))
  const tags = [
    ...new Set([
      ...coreTags,
      ...recipes.flatMap((recipe) => recipe.tags),
      ...(filters.tags ?? []),
    ]),
  ]

  const tabs = [
    { meal: undefined, label: 'All', count: inAnyMeal.length },
    ...mealTypes.map((meal) => ({
      meal,
      label: mealLabels[meal],
      count: inAnyMeal.filter((recipe) => recipe.mealType === meal).length,
    })),
  ]

  return (
    <main className="pb-16">
      <Hero>
        <form
          role="search"
          className="relative max-w-lg"
          onSubmit={(event) => {
            event.preventDefault()
            searchInput.current?.blur()
          }}
        >
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            ref={searchInput}
            type="search"
            defaultValue={q}
            onChange={(event) =>
              updateFilters({ q: event.target.value.trim() || undefined })
            }
            aria-label="Search recipes"
            placeholder="Try feta, lentils or #quick"
            autoComplete="off"
            enterKeyHint="search"
            className="h-14 w-full rounded-full bg-card pr-5 pl-12 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-4 focus-visible:ring-yolk"
          />
        </form>
      </Hero>

      <div className="relative mx-auto -mt-12 max-w-content px-4 sm:px-6">
        <div
          role="group"
          aria-label="Meal type"
          className="relative z-10 -mb-0.5 no-scrollbar flex gap-1 overflow-x-auto pt-1"
        >
          {tabs.map((tab) => {
            const active = filters.meal === tab.meal
            return (
              <button
                key={tab.label}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilters({ meal: tab.meal })}
                className={cn(
                  'h-12 shrink-0 rounded-t-xl border-2 border-primary px-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-yolk focus-visible:ring-inset motion-reduce:transition-none sm:px-5 sm:text-base',
                  active
                    ? 'border-b-card bg-card text-primary'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent',
                )}
              >
                {tab.label}{' '}
                <span className="font-normal tabular-nums opacity-80">
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="rounded-tr-2xl rounded-b-2xl border-2 border-primary bg-card p-4 sm:p-7">
          <RecipeFilterBar
            filters={filters}
            cuisines={cuisines}
            tags={tags}
            onChange={updateFilters}
          />

          <div className="mt-6 mb-5 flex min-h-10 items-center justify-between gap-4 border-t pt-5">
            <p role="status" className="font-medium">
              {visible.length} {visible.length === 1 ? 'recipe' : 'recipes'}
            </p>
            {hasFilters && (
              <Button variant="ghost" onClick={clearFilters}>
                <XIcon aria-hidden="true" />
                Clear filters
              </Button>
            )}
          </div>

          {visible.length > 0 ? (
            <ul className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((recipe, index) => (
                <li key={recipe.id}>
                  <RecipeCard recipe={recipe} priority={index < 3} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              boxIsEmpty={recipes.length === 0}
              onClear={clearFilters}
            />
          )}
        </div>
      </div>
    </main>
  )
}

function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <img
        src={cdnImage('/img/hero.jpg', 1248)}
        alt=""
        loading="lazy"
        className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover md:block"
      />
      <div className="mx-auto max-w-content px-4 pt-8 pb-20 sm:px-6 md:pt-14 md:pb-28">
        <div className="space-y-6 md:w-1/2 md:pr-10">
          <h1 className="font-display text-5xl leading-[0.95] text-balance lg:text-7xl">
            What are we cooking?
          </h1>
          {children}
        </div>
      </div>
    </section>
  )
}

function EmptyState({
  boxIsEmpty,
  onClear,
}: {
  boxIsEmpty: boolean
  onClear: () => void
}) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-xl gingham px-4 py-14">
      <div className="max-w-md space-y-5 rounded-2xl bg-card px-6 py-8 text-center">
        <h2 className="font-display text-2xl text-primary">
          {boxIsEmpty ? 'The recipe box is empty' : 'Nothing matches that mix'}
        </h2>
        <p>
          {boxIsEmpty
            ? 'Add the dish you make without looking anything up.'
            : 'Drop a filter, or add the recipe you were hoping to find.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {!boxIsEmpty && (
            <Button size="lg" onClick={onClear}>
              Clear filters
            </Button>
          )}
          <Button
            size="lg"
            variant={boxIsEmpty ? 'default' : 'outline'}
            asChild
          >
            <Link to="/new">Add recipe</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

function HomePending() {
  return (
    <main className="pb-16">
      <Hero>
        <div className="h-14 max-w-lg rounded-full bg-card" />
      </Hero>
      <div className="relative mx-auto -mt-12 max-w-content px-4 pt-12 sm:px-6">
        <div className="rounded-2xl border-2 border-primary bg-card p-4 sm:p-7">
          <p role="status" className="sr-only">
            Loading recipes…
          </p>
          <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-4/3 rounded-xl" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
