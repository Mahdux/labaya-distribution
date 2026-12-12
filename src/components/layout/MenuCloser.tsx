'use client'

import { useEffect } from 'react'

import { usePathname } from '@/i18n/navigation'

/** Ferme un menu (<details id>) sur Échap, après navigation et sur un clic en dehors. */
export function MenuCloser({ id }: { id: string }) {
  const pathname = usePathname()

  useEffect(() => {
    const el = document.getElementById(id) as HTMLDetailsElement | null
    if (el) el.open = false
  }, [id, pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.getElementById(id) as HTMLDetailsElement | null
      if (e.key === 'Escape' && el?.open) {
        el.open = false
        el.querySelector('summary')?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      const el = document.getElementById(id) as HTMLDetailsElement | null
      if (el?.open && ((e.target as Element).closest('a') || !el.contains(e.target as Node))) el.open = false
    }
    // Le focus quitte le menu (Tab) : il se referme.
    const onFocusOut = (e: FocusEvent) => {
      const el = document.getElementById(id) as HTMLDetailsElement | null
      if (el?.open && e.relatedTarget && !el.contains(e.relatedTarget as Node)) el.open = false
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [id])

  return null
}
