import { useState } from 'react'
import { ExternalLinkIcon, PlayIcon } from 'lucide-react'
import { RecipePhoto } from '@/components/recipe-photo'
import { Button } from '@/components/ui/button'
import type { Recipe } from '@/lib/recipe-schema'
import { parseVideo } from '@/lib/video'
import { cn } from '@/lib/utils'

/** Loads the YouTube or TikTok player only after a click; other links just open. */
export function RecipeVideo({ recipe }: { recipe: Recipe }) {
  const [playing, setPlaying] = useState(false)
  const video = parseVideo(recipe.videoUrl)
  if (!video) return null

  return (
    <section id="video" aria-labelledby="video-heading" className="scroll-mt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="video-heading"
          className="font-display text-2xl text-primary sm:text-3xl"
        >
          Watch it made
        </h2>
        <Button variant="outline" size="lg" asChild>
          <a href={recipe.videoUrl} target="_blank" rel="noopener noreferrer">
            Open on {video.site}
            <ExternalLinkIcon aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Button>
      </div>
      {video.embedUrl && (
        <div
          className={cn(
            'relative overflow-hidden rounded-2xl bg-foreground',
            video.portrait ? 'aspect-9/16 max-w-xs' : 'aspect-video',
          )}
        >
          {playing ? (
            <iframe
              src={video.embedUrl}
              title={`Video: ${recipe.title}`}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 size-full outline-none focus-visible:ring-4 focus-visible:ring-yolk focus-visible:ring-inset"
            >
              <RecipePhoto
                recipe={
                  video.thumbnailUrl ? { ...recipe, imagePath: '' } : recipe
                }
                sizes="(min-width: 1024px) 680px, 92vw"
              />
              <span className="absolute top-1/2 left-1/2 grid size-18 -translate-1/2 place-items-center rounded-full bg-yolk text-yolk-foreground transition-transform group-hover:scale-110 motion-reduce:transition-none">
                <PlayIcon className="size-8 fill-current" aria-hidden="true" />
              </span>
              <span className="sr-only">Play video</span>
            </button>
          )}
        </div>
      )}
    </section>
  )
}
