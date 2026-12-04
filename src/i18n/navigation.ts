import { createNavigation } from 'next-intl/navigation'

import { routing } from './routing'

// Toujours utiliser ces versions (et non celles de `next/link`) pour garder la langue dans l'URL.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
