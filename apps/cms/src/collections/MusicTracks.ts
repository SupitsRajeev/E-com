import type { CollectionConfig } from 'payload'
import { authenticated } from '../lib/access'
import { revalidateStorefront } from '../lib/revalidate'

/**
 * Tracks for the optional site music player. Only tracks marked active and
 * with a licence confirmation are served to the storefront.
 */
export const MusicTracks: CollectionConfig = {
  slug: 'music-tracks',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'artist', 'active', 'order'] },
  defaultSort: 'order',
  access: {
    read: ({ req }) => (req.user ? true : { active: { equals: true } }),
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'artist', type: 'text', required: true },
    { name: 'audio', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'licence',
      type: 'textarea',
      required: true,
      admin: { description: 'Who licensed this track to the brand and on what terms. Required before it can play on the site.' },
    },
    { name: 'active', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['music'], req)],
  },
}
