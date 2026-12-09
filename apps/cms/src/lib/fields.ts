import type { Field } from 'payload'

/** URL-safe slug, unique per collection. */
export const slugField = (): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Lower-case words separated by hyphens, e.g. "returns-and-exchanges".',
  },
  validate: (value: unknown) =>
    typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
      ? true
      : 'Use lower-case letters, numbers and single hyphens only.',
})

/** Per-page search and social metadata. Empty fields fall back to site defaults. */
export const seoField = (): Field => ({
  name: 'seo',
  type: 'group',
  admin: { description: 'Leave empty to use the page title and site defaults.' },
  fields: [
    { name: 'title', type: 'text', maxLength: 70 },
    { name: 'description', type: 'textarea', maxLength: 160 },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
})

/** A labelled link to a storefront path or a full URL. */
export const linkFields = (): Field[] => [
  { name: 'label', type: 'text', required: true },
  {
    name: 'href',
    type: 'text',
    required: true,
    admin: { description: 'A storefront path like /collections/winter-00, or a full https:// URL.' },
    validate: (value: unknown) =>
      typeof value === 'string' && (/^\/[^\s]*$/.test(value) || /^https:\/\/[^\s]+$/.test(value))
        ? true
        : 'Start with / for a storefront page or https:// for another site.',
  },
]
