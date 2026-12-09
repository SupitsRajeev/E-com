import type { GlobalConfig } from 'payload'
import { anyone, isAdmin } from '../lib/access'
import { revalidateStorefront } from '../lib/revalidate'

/** Brand-wide details shown in the footer, contact page and structured data. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: anyone, update: isAdmin },
  fields: [
    { name: 'brandName', type: 'text', required: true, defaultValue: 'HIMAL-00' },
    { name: 'legalName', type: 'text' },
    { name: 'panNumber', type: 'text', label: 'PAN / VAT number' },
    {
      name: 'contact',
      type: 'group',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'phone', type: 'text' },
        { name: 'whatsapp', type: 'text', admin: { description: 'International format, e.g. +97798XXXXXXXX' } },
        { name: 'address', type: 'textarea' },
        { name: 'hours', type: 'text' },
      ],
    },
    {
      name: 'social',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: ['instagram', 'tiktok', 'facebook', 'youtube', 'x'].map((v) => ({ label: v, value: v })),
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'defaultTitle', type: 'text' },
        { name: 'titleTemplate', type: 'text', defaultValue: '%s | HIMAL-00', admin: { description: '%s is replaced by the page title.' } },
        { name: 'defaultDescription', type: 'textarea', maxLength: 160 },
        { name: 'defaultImage', type: 'upload', relationTo: 'media' },
      ],
    },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['site-settings'], req)],
  },
}
