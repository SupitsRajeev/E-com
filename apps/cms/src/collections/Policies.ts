import type { CollectionConfig } from 'payload'
import { authenticated, publishedOrAuthenticated } from '../lib/access'
import { seoField, slugField } from '../lib/fields'
import { revalidateStorefront } from '../lib/revalidate'

/** Shipping, returns, privacy, terms and pre-order policies. */
export const Policies: CollectionConfig = {
  slug: 'policies',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', 'effectiveDate', '_status'] },
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    {
      name: 'effectiveDate',
      type: 'date',
      required: true,
      admin: { position: 'sidebar', description: 'Shown as "Last updated" on the page.' },
    },
    { name: 'summary', type: 'textarea', admin: { description: 'One or two plain sentences shown above the policy.' } },
    { name: 'content', type: 'richText', required: true },
    seoField(),
  ],
  hooks: {
    afterChange: [({ doc, req }) => revalidateStorefront([`policy:${doc.slug}`], req)],
  },
}
