import type { CollectionConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { revalidateStorefront } from '../lib/revalidate'

/** Curated social tiles: static images and links, no third-party embed script. */
export const SocialPosts: CollectionConfig = {
  slug: 'social-posts',
  admin: { useAsTitle: 'url', defaultColumns: ['image', 'url', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    { name: 'url', type: 'text', required: true, admin: { description: 'Link to the original post.' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['social'], req)],
  },
}
