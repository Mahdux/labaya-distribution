import type { ReactNode } from 'react'

import type { NileItem } from '@/components/home/NileCarousel'

export type VariantProps = {
  items: NileItem[]
  header: ReactNode
  labels: { region: string; prev: string; next: string; pause: string; play: string; view: string; pick: string }
}
