import type { CollectionConfig } from 'payload'
import { anyone, authenticated } from '../lib/access'

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024

/**
 * Images, video and audio for editorial content. Images get responsive sizes
 * at upload; the storefront serves them through next/image as AVIF/WebP.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'mimeType', 'updatedAt'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: {
        description:
          'Describe what the image shows for people using screen readers. For decorative images write "decorative".',
      },
    },
    {
      name: 'credit',
      type: 'text',
      admin: { description: 'Photographer or licence holder, kept for usage rights.' },
    },
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'audio/mpeg', 'audio/mp4', 'audio/ogg'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumb', width: 400 },
      { name: 'card', width: 800 },
      { name: 'large', width: 1600 },
      { name: 'hero', width: 2400 },
    ],
    adminThumbnail: 'thumb',
  },
  hooks: {
    beforeValidate: [
      ({ req }) => {
        const size = req.file?.size
        if (size && size > MAX_UPLOAD_BYTES) {
          throw new Error('Files must be 50 MB or smaller. Compress video before uploading.')
        }
      },
    ],
  },
}
