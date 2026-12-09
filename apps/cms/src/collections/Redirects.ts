import type { CollectionConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { revalidateStorefront } from '../lib/revalidate'

/** Storefront redirects, e.g. when a product or collection handle changes. */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { useAsTitle: 'from', defaultColumns: ['from', 'to', 'permanent'] },
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) =>
        typeof value === 'string' && /^\/[^\s?#]*$/.test(value) ? true : 'A storefront path starting with /, without ? or #.',
    },
    {
      name: 'to',
      type: 'text',
      required: true,
      validate: (value: unknown) =>
        typeof value === 'string' && (/^\/[^\s]*$/.test(value) || /^https:\/\/[^\s]+$/.test(value))
          ? true
          : 'A storefront path starting with / or a full https:// URL.',
    },
    { name: 'permanent', type: 'checkbox', defaultValue: true, admin: { description: 'Permanent (301) for moved pages; temporary (302) otherwise.' } },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['redirects'], req)],
  },
}
