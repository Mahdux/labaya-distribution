import type { CollectionConfig } from 'payload'

import { adminFieldOnly, isAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'roles'],
    group: 'Administration',
  },
  auth: {
    tokenExpiration: 60 * 60 * 12, // 12 h
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 min
  },
  access: {
    // Le tout premier utilisateur est créé librement (Payload l'autorise), puis admin seulement.
    create: isAdmin,
    delete: isAdmin,
    read: ({ req }) => Boolean(req.user),
    update: ({ req, id }) => {
      const user = req.user as { id: number | string; roles?: string[] } | null
      if (!user) return false
      if (user.roles?.includes('admin')) return true
      return user.id === id // chacun peut modifier son propre profil
    },
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom' },
    {
      name: 'roles',
      type: 'select',
      label: 'Rôles',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Éditeur média (produits, recettes)', value: 'editor' },
        { label: 'Commercial (devis, partenariats)', value: 'sales' },
      ],
      access: {
        create: adminFieldOnly,
        update: adminFieldOnly,
      },
      hooks: {
        beforeChange: [
          // Le premier compte créé est toujours administrateur.
          async ({ req, operation, value }) => {
            if (operation !== 'create') return value
            const { totalDocs } = await req.payload.count({ collection: 'users', req })
            return totalDocs === 0 ? ['admin'] : value
          },
        ],
      },
    },
  ],
}
