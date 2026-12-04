import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor' | 'sales'

type UserLike = { roles?: Role[] | null } | null | undefined

const hasRole = (user: UserLike, ...roles: Role[]): boolean =>
  Boolean(user?.roles?.some((role) => roles.includes(role)))

const getUser = (req: PayloadRequest): UserLike => req.user as UserLike

/** Administrateur uniquement. */
export const isAdmin: Access = ({ req }) => hasRole(getUser(req), 'admin')

/** Administrateur ou éditeur média (contenu du site). */
export const isAdminOrEditor: Access = ({ req }) => hasRole(getUser(req), 'admin', 'editor')

/** Administrateur ou commercial (devis, partenariats). */
export const isAdminOrSales: Access = ({ req }) => hasRole(getUser(req), 'admin', 'sales')

/** N'importe quel membre connecté de l'équipe. */
export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

/**
 * Lecture publique du contenu publié uniquement.
 * Les membres connectés voient aussi les brouillons.
 */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Champ réservé à l'administrateur. */
export const adminFieldOnly: FieldAccess = ({ req }) => hasRole(getUser(req), 'admin')
