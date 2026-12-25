import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
// Used only when the browser blocks localStorage.
const fallback = new Map<string, string>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function read(key: string) {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return fallback.get(key) ?? ''
  }
}

function write(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    fallback.set(key, value)
  }
  listeners.forEach((listener) => listener())
}

function parse(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.map(String) : []
  } catch {
    return []
  }
}

/** Ticked items for one recipe, kept in this browser so a locked phone loses nothing. */
export function useChecklist(recipeId: number) {
  const key = `second-helping:checked:${recipeId}`
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => '',
  )
  const checked = parse(raw)

  return {
    checked,
    toggle(item: string) {
      const next = checked.includes(item)
        ? checked.filter((current) => current !== item)
        : [...checked, item]
      write(key, next.length > 0 ? JSON.stringify(next) : '')
    },
    clear: () => write(key, ''),
  }
}
