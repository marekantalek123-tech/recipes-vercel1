import { cn } from '@/lib/utils'

export function ToggleChip({
  pressed,
  className,
  ...props
}: React.ComponentProps<'button'> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'h-10 shrink-0 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none',
        pressed
          ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
          : 'border-input bg-card hover:border-primary hover:bg-accent',
        className,
      )}
      {...props}
    />
  )
}
