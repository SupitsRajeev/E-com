import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../lib/access'
import { seoField, slugField } from '../lib/fields'
import { revalidateStorefront } from '../lib/revalidate'

/** Simple editorial pages: About, Contact and similar. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status', 'updatedAt'] },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText', required: true },
    seoField(),
  ],
  hooks: {
    afterChange: [({ doc, req }) => revalidateStorefront([`page:${doc.slug}`], req)],
  },
}
