import { useState } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import { Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import type { Recipe } from '@/lib/recipe-schema'
import { deleteRecipe } from '@/lib/recipes.functions'

export function DeleteRecipe({ recipe }: { recipe: Recipe }) {
  const router = useRouter()
  const navigate = useNavigate()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      await deleteRecipe({ data: { id: recipe.id } })
    } catch {
      setDeleting(false)
      toast.error('The recipe wasn’t deleted. Please try again.')
      return
    }
    // Drop the cached list so the deleted recipe doesn't flash up on it.
    router.clearCache()
    await navigate({ to: '/', replace: true })
    toast.success(`${recipe.title} deleted`)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="lg">
          <Trash2Icon aria-hidden="true" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="pr-6 leading-snug">
            Delete {recipe.title}?
          </DialogTitle>
          <DialogDescription>
            It goes for everyone who uses this recipe box, and can’t be brought
            back.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" size="lg" disabled={deleting}>
              Keep it
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            size="lg"
            disabled={deleting}
            onClick={() => void handleDelete()}
          >
            {deleting ? 'Deleting…' : 'Delete recipe'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
