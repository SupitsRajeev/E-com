import type { GlobalConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { revalidateStorefront } from '../lib/revalidate'

export const AnnouncementBar: GlobalConfig = {
  slug: 'announcement-bar',
  access: { read: anyone, update: authenticated },
  fields: [
    { name: 'enabled', type: 'checkbox', defaultValue: false },
    {
      name: 'messages',
      type: 'array',
      maxRows: 4,
      admin: { description: 'Shown one after another. Keep each under 80 characters.' },
      fields: [
        { name: 'text', type: 'text', required: true, maxLength: 100 },
        { name: 'href', type: 'text', admin: { description: 'Optional link: /path or https:// URL.' } },
        { name: 'startsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'endsAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
      ],
    },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['announcement'], req)],
  },
}
