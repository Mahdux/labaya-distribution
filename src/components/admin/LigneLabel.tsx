'use client'

import { useRowLabel } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type Relation = number | { id?: number; name?: string; title?: string } | null | undefined
type Ligne = Record<string, unknown> & { produit?: Relation; recette?: Relation }

const TEXTES = ['titre', 'nom', 'question', 'texte'] as const

/** Titre d'une ligne de liste repliée : le nom du produit ou de la recette choisi, sinon son texte principal. */
export function LigneLabel() {
  const { data, rowNumber } = useRowLabel<Ligne>()
  const relation = data?.produit ?? data?.recette
  const id = typeof relation === 'number' ? relation : null
  const collection = data?.produit ? 'products' : 'recipes'
  const [nom, setNom] = useState<{ id: number; nom: string } | null>(null)

  useEffect(() => {
    if (id === null) return
    let annule = false
    fetch(`/api/${collection}/${id}?depth=0&locale=fr`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((doc) => {
        const n = doc?.name ?? doc?.title
        if (!annule && n) setNom({ id, nom: n })
      })
      .catch(() => {})
    return () => {
      annule = true
    }
  }, [collection, id])

  const texte = TEXTES.map((k) => data?.[k]).find((v): v is string => typeof v === 'string' && Boolean(v.trim()))
  const objet = relation && typeof relation === 'object' ? (relation.name ?? relation.title) : null
  const label = objet ?? (nom && nom.id === id ? nom.nom : null) ?? texte
  const position = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return <span>{label ? `${position} · ${label}` : position}</span>
}
