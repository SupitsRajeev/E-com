import type { CollectionConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { revalidateStorefront } from '../lib/revalidate'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { useAsTitle: 'question', defaultColumns: ['question', 'category', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: authenticated, update: authenticated, delete: authenticated },
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'richText', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'orders',
      options: [
        { label: 'Orders and payment', value: 'orders' },
        { label: 'Delivery', value: 'delivery' },
        { label: 'Returns and exchanges', value: 'returns' },
        { label: 'Sizing and care', value: 'sizing' },
        { label: 'Pre-orders and drops', value: 'preorders' },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['faqs'], req)],
  },
}
