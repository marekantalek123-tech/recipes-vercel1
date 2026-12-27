import { ChevronDownIcon } from 'lucide-react'
import { ToggleChip } from '@/components/toggle-chip'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { RecipeFilters } from '@/lib/recipe-filters'
import { formatMinutes, timeLimits } from '@/lib/recipe-schema'

const allCuisines = '__all__'

// Matched against recipe tags, so a recipe shows only if it is labelled
const diets = [
  'vegan', 'vegetarian', 'pescatarian', 'keto', 'low-carb', 'paleo',
  'mediterranean', 'high-protein', 'low-fat', 'low-sodium', 'low-fodmap',
  'low-histamine', 'sugar-free', 'halal', 'kosher', 'raw', 'whole30',
  'gluten-free', 'wheat-free', 'lactose-free', 'dairy-free', 'egg-free',
  'nut-free', 'peanut-free', 'soy-free', 'fish-free', 'shellfish-free',
  'mollusc-free', 'sesame-free', 'mustard-free', 'celery-free', 'lupin-free',
  'sulphite-free', 'fructose-free', 'corn-free', 'nightshade-free',
]

export function RecipeFilterBar({
  filters,
  cuisines,
  tags,
  onChange,
}: {
  filters: RecipeFilters
  cuisines: string[]
  tags: string[]
  onChange: (change: Partial<RecipeFilters>) => void
}) {
  const activeTags = filters.tags ?? []
  const activeDiets = activeTags.filter((tag) => diets.includes(tag))
  const otherTags = activeTags.filter((tag) => !diets.includes(tag))

  function toggleTag(tag: string) {
    const next = activeTags.includes(tag)
      ? activeTags.filter((active) => active !== tag)
      : [...activeTags, tag]
    onChange({ tags: next.length > 0 ? next : undefined })
  }

  return (
    <div className="grid pt-3 pb-4 items-start gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-[auto_auto_auto_auto] lg:justify-start">
      <div role="group" aria-labelledby="filter-time">
        <p id="filter-time" className="mb-2 text-sm font-semibold">
          Ready within
        </p>
        <div className="flex gap-2">
          {timeLimits.map((limit) => (
            <ToggleChip
              key={limit}
              pressed={filters.time === limit}
              onClick={() =>
                onChange({ time: filters.time === limit ? undefined : limit })
              }
            >
              {formatMinutes(limit)}
            </ToggleChip>
          ))}
        </div>
      </div>

      <div>
        <p id="filter-cuisine" className="mb-2 text-sm font-semibold">
          Cuisine
        </p>
        <Select
          value={filters.cuisine ?? allCuisines}
          onValueChange={(value) =>
            onChange({ cuisine: value === allCuisines ? undefined : value })
          }
        >
          <SelectTrigger
            aria-labelledby="filter-cuisine filter-cuisine-value"
            className="w-full bg-card data-[size=default]:h-10 sm:w-48"
          >
            <span id="filter-cuisine-value" className="truncate">
              <SelectValue>{filters.cuisine ?? 'All cuisines'}</SelectValue>
            </span>
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value={allCuisines}>All cuisines</SelectItem>
            {cuisines.map((cuisine) => (
              <SelectItem key={cuisine} value={cuisine}>
                {cuisine}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div
        role="group"
        aria-labelledby="filter-diets"
        className="min-w-0"
      >
        <p id="filter-diets" className="mb-2 text-sm font-semibold">
          Diets and intolerances
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              aria-labelledby="filter-diets filter-diets-value"
              className="h-10 w-full justify-between bg-card font-normal sm:w-48"
            >
              <span id="filter-diets-value" className="truncate">
                {activeDiets.length > 0
                  ? activeDiets.join(', ')
                  : 'Any diet'}
              </span>
              <ChevronDownIcon aria-hidden="true" className="opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-72 w-52">
            {diets.map((tag) => (
              <DropdownMenuCheckboxItem
                key={tag}
                checked={activeTags.includes(tag)}
                onCheckedChange={() => toggleTag(tag)}
                onSelect={(event) => event.preventDefault()}
              >
                {tag}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <p className="mt-1 text-xs sm:max-w-48">
          Labels are not verified. Check ingredients for allergies.
        </p>
      </div>

      <div
        role="group"
        aria-labelledby="filter-tags"
        className="min-w-0"
      >
        <p id="filter-tags" className="mb-2 text-sm font-semibold">
          Tags
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              aria-labelledby="filter-tags filter-tags-value"
              className="h-10 w-full justify-between bg-card font-normal sm:w-48"
            >
              <span id="filter-tags-value" className="truncate">
                {otherTags.length > 0
                  ? otherTags.map((tag) => `#${tag}`).join(' ')
                  : 'All tags'}
              </span>
              <ChevronDownIcon aria-hidden="true" className="opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {tags.filter((tag) => !diets.includes(tag)).map((tag) => (
              <DropdownMenuCheckboxItem
                key={tag}
                checked={activeTags.includes(tag)}
                onCheckedChange={() => toggleTag(tag)}
                onSelect={(event) => event.preventDefault()}
              >
                #{tag}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
