import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Faqs } from './collections/Faqs'
import { Lookbooks } from './collections/Lookbooks'
import { Media } from './collections/Media'
import { MusicTracks } from './collections/MusicTracks'
import { Pages } from './collections/Pages'
import { Policies } from './collections/Policies'
import { Redirects } from './collections/Redirects'
import { SocialPosts } from './collections/SocialPosts'
import { Users } from './collections/Users'
import { AnnouncementBar } from './globals/AnnouncementBar'
import { Homepage } from './globals/Homepage'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const isProduction = process.env.NODE_ENV === 'production'

const secret = process.env.PAYLOAD_SECRET
if (!secret || (isProduction && secret.length < 32)) {
  throw new Error('PAYLOAD_SECRET must be set (32+ characters in production).')
}

const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000'
const trustedOrigins = [serverURL, process.env.STOREFRONT_URL].filter(
  (origin): origin is string => Boolean(origin),
)

export default buildConfig({
  serverURL,
  secret,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Content' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Pages, Policies, Lookbooks, Faqs, SocialPosts, MusicTracks, Redirects, Media, Users],
  globals: [Homepage, AnnouncementBar, SiteSettings],
  editor: lexicalEditor(),
  cors: trustedOrigins,
  csrf: trustedOrigins,
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Schema changes go through committed migrations, never auto-push, so
    // development and production databases cannot drift.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: process.env.S3_BUCKET
    ? [
        s3Storage({
          collections: {
            media: {
              prefix: 'cms',
              generateFileURL: ({ filename, prefix }) =>
                `${process.env.S3_PUBLIC_URL}/${prefix ? `${prefix}/` : ''}${filename}`,
            },
          },
          bucket: process.env.S3_BUCKET,
          config: {
            endpoint: process.env.S3_ENDPOINT,
            region: process.env.S3_REGION || 'auto',
            forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
            },
          },
        }),
      ]
    : [],
})
