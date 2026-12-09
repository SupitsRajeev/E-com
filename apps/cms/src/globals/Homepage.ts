import type { GlobalConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'
import { linkFields } from '../lib/fields'
import { revalidateStorefront } from '../lib/revalidate'

/**
 * Editorial content of the homepage and the intro sequence. Product grids
 * (new arrivals, best sellers) come live from Medusa; the CMS only picks which
 * collection or category handles to feature.
 */
export const Homepage: GlobalConfig = {
  slug: 'homepage',
  access: { read: anyone, update: authenticated },
  versions: { drafts: true, max: 25 },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            {
              name: 'hero',
              type: 'group',
              fields: [
                { name: 'eyebrow', type: 'text', admin: { description: 'Small label above the headline, e.g. AW26 · KATHMANDU' } },
                { name: 'headline', type: 'textarea', required: true, admin: { description: 'One line per row of the oversized headline.' } },
                { name: 'statement', type: 'text', maxLength: 140 },
                { name: 'image', type: 'upload', relationTo: 'media', required: true, admin: { description: 'Poster image; also the mobile hero. This is the page\'s largest element, so keep it under 300 KB.' } },
                { name: 'video', type: 'upload', relationTo: 'media', admin: { description: 'Optional desktop loop. Never autoplays on mobile data.' } },
                { name: 'primaryCta', type: 'group', fields: linkFields() },
                { name: 'secondaryCta', type: 'group', fields: linkFields() },
              ],
            },
          ],
        },
        {
          label: 'Sections',
          fields: [
            {
              name: 'featuredCollection',
              type: 'group',
              fields: [
                { name: 'collectionHandle', type: 'text', admin: { description: 'Medusa collection handle shown as "Latest collection".' } },
                { name: 'description', type: 'textarea' },
                { name: 'image', type: 'upload', relationTo: 'media' },
                { name: 'secondaryImage', type: 'upload', relationTo: 'media' },
              ],
            },
            {
              name: 'drop',
              type: 'group',
              admin: { description: 'Limited drop with countdown. The countdown uses this exact time (Nepal time).' },
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: false },
                { name: 'title', type: 'text' },
                { name: 'note', type: 'text' },
                { name: 'launchAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
                { name: 'collectionHandle', type: 'text' },
              ],
            },
            {
              name: 'editorial',
              type: 'group',
              fields: [
                { name: 'line', type: 'textarea' },
                { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 8 },
              ],
            },
            {
              name: 'brandStory',
              type: 'group',
              fields: [
                { name: 'text', type: 'textarea' },
                { name: 'link', type: 'group', fields: linkFields().map((f) => ({ ...f, required: false })) },
              ],
            },
            { name: 'featuredLookbook', type: 'relationship', relationTo: 'lookbooks' },
          ],
        },
        {
          label: 'Intro sequence',
          fields: [
            {
              name: 'intro',
              type: 'group',
              admin: { description: 'Plays once per visit on the homepage only. Visitors can always skip it.' },
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: true },
                { name: 'headline', type: 'textarea', admin: { description: 'Two short lines work best.' } },
                { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 4, admin: { description: 'Up to four stills, each under 60 KB.' } },
                { name: 'statement', type: 'text', maxLength: 80 },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [({ req }) => revalidateStorefront(['homepage'], req)],
  },
}
