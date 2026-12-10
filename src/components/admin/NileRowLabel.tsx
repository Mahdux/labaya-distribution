'use client'

import { useRowLabel } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

/** Titre d'une ligne du carrousel The Nile dans le back-office : le nom du produit choisi. */
export function NileRowLabel() {
  const { data, rowNumber } = useRowLabel<{ product?: number | { name?: string } | null }>()
  const product = data?.product
  const id = typeof product === 'number' ? product : null
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    if (id === null) return
    let cancelled = false
    fetch(`/api/products/${id}?depth=0&locale=fr`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((doc) => {
        if (!cancelled) setName(doc?.name ?? null)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [id])

  const label = (product && typeof product === 'object' ? product.name : name) ?? null
  const position = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return <span>{label ? `${position} · ${label}` : `Produit ${position}`}</span>
}
