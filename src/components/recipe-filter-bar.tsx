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

  function toggleTag(tag: string) {
    const next = activeTags.includes(tag)
      ? activeTags.filter((active) => active !== tag)
      : [...activeTags, tag]
    onChange({ tags: next.length > 0 ? next : undefined })
  }

  return (
    <div className="grid pt-3 pb-4 gap-x-10 gap-y-5 sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_auto_1fr]">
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
        aria-labelledby="filter-tags"
        className="min-w-0 sm:col-span-2 lg:col-span-1"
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
                {activeTags.length > 0
                  ? activeTags.map((tag) => `#${tag}`).join(' ')
                  : 'All tags'}
              </span>
              <ChevronDownIcon aria-hidden="true" className="opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {tags.map((tag) => (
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
