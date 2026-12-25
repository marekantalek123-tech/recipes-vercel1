import {
  CakeSliceIcon,
  EggFriedIcon,
  SaladIcon,
  SoupIcon,
  type LucideIcon,
} from 'lucide-react'
import type { MealType, Recipe } from '@/lib/recipe-schema'
import { parseVideo } from '@/lib/video'
import { cn } from '@/lib/utils'

const mealIcons: Record<MealType, LucideIcon> = {
  breakfast: EggFriedIcon,
  lunch: SaladIcon,
  dinner: SoupIcon,
  dessert: CakeSliceIcon,
}

export function cdnImage(path: string, _width: number) {
  return path
}

/**
 * Uses the recipe's own photo, then the YouTube thumbnail, then a drawn plate.
 * Fills its parent, so the parent sets the size and aspect ratio.
 */
export function RecipePhoto({
  recipe,
  sizes,
  priority = false,
  className,
}: {
  recipe: Pick<Recipe, 'imagePath' | 'videoUrl' | 'mealType'>
  sizes: string
  priority?: boolean
  className?: string
}) {
  const loading = priority ? 'eager' : 'lazy'
  const imageClass = cn('absolute inset-0 size-full object-cover', className)

  if (recipe.imagePath) {
    return (
      <img
        src={cdnImage(recipe.imagePath, 800)}
        srcSet={[400, 800, 1152]
          .map((width) => `${cdnImage(recipe.imagePath, width)} ${width}w`)
          .join(', ')}
        sizes={sizes}
        alt=""
        loading={loading}
        className={imageClass}
      />
    )
  }

  const thumbnail = parseVideo(recipe.videoUrl)?.thumbnailUrl
  if (thumbnail) {
    return (
      <img
        src={thumbnail}
        alt=""
        loading={loading}
        referrerPolicy="no-referrer"
        className={imageClass}
      />
    )
  }

  const Icon = mealIcons[recipe.mealType]
  return (
    <div
      aria-hidden="true"
      className={cn(
        'absolute inset-0 flex items-center justify-center gingham',
        className,
      )}
    >
      <div className="flex aspect-square h-[78%] items-center justify-center rounded-full border-4 border-primary bg-card shadow-lg">
        <div className="flex size-[72%] items-center justify-center rounded-full border border-border bg-background">
          <Icon className="size-1/2 text-primary" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  )
}
