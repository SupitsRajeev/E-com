import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../lib/access'
import { seoField, slugField } from '../lib/fields'
import { revalidateStorefront } from '../lib/revalidate'

/**
 * A shoppable lookbook. Each look is one image with hotspots pointing at
 * Medusa products by handle; the storefront fetches live price and stock for
 * those handles, so the CMS never stores commerce data.
 */
export const Lookbooks: CollectionConfig = {
  slug: 'lookbooks',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'season', '_status', 'updatedAt'] },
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
    { name: 'season', type: 'text', admin: { description: 'e.g. AW26' } },
    { name: 'intro', type: 'textarea' },
    {
      name: 'looks',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Look', plural: 'Looks' },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', type: 'text' },
        {
          name: 'hotspots',
          type: 'array',
          labels: { singular: 'Hotspot', plural: 'Hotspots' },
          admin: { description: 'Position each dot as a percentage from the top-left of the image.' },
          fields: [
            { name: 'productHandle', type: 'text', required: true, admin: { description: 'Medusa product handle, e.g. heavyweight-zip-hoodie' } },
            { name: 'x', type: 'number', required: true, min: 0, max: 100, admin: { width: '50%' } },
            { name: 'y', type: 'number', required: true, min: 0, max: 100, admin: { width: '50%' } },
          ],
        },
      ],
    },
    seoField(),
  ],
  hooks: {
    afterChange: [({ doc, req }) => revalidateStorefront(['lookbooks', `lookbook:${doc.slug}`], req)],
  },
}
