import { Link } from '@tanstack/react-router'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function SiteHeader() {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-md font-display text-xl outline-offset-4 outline-yolk focus-visible:outline-2 sm:text-2xl"
        >
          <img src="/favicon.svg" alt="" className="size-8" />
          Second Helping
        </Link>
          <Button
            asChild
            className="h-11 rounded-full bg-yolk px-5 text-base font-semibold text-yolk-foreground hover:bg-yolk/85 focus-visible:ring-yolk/60"
          >
            <Link to="/new">
              <PlusIcon aria-hidden="true" />
              Add recipe
            </Link>
          </Button>
      </div>
    </header>
  )
}
