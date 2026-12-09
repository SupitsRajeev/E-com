import { loadEnv, defineConfig, MedusaError } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const isProduction = process.env.NODE_ENV === "production"
const redisUrl = process.env.REDIS_URL

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new MedusaError(
      MedusaError.Types.INVALID_ARGUMENT,
      `Missing required environment variable ${name}`
    )
  }
  return value
}

// Secrets must be real in production; the template's "supersecret" fallback is
// only tolerated locally.
const jwtSecret = isProduction ? required("JWT_SECRET") : process.env.JWT_SECRET
const cookieSecret = isProduction
  ? required("COOKIE_SECRET")
  : process.env.COOKIE_SECRET

// Redis-backed infrastructure modules switch on when REDIS_URL is set. Without
// it (unit tests, quick local runs) Medusa falls back to its in-memory modules,
// which are fine for a single process but lose events and locks on restart.
const redisModules = redisUrl
  ? [
      {
        resolve: "@medusajs/medusa/event-bus-redis",
        options: {
          redisUrl,
          jobOptions: { attempts: 3, removeOnComplete: { age: 3600 } },
        },
      },
      {
        resolve: "@medusajs/medusa/workflow-engine-redis",
        options: { redis: { redisUrl } },
      },
      {
        resolve: "@medusajs/medusa/locking",
        options: {
          providers: [
            {
              resolve: "@medusajs/medusa/locking-redis",
              id: "locking-redis",
              is_default: true,
              options: { redisUrl },
            },
          ],
        },
      },
    ]
  : []

// Media goes to S3-compatible storage (Cloudflare R2 in production, SeaweedFS
// locally) when a bucket is configured; otherwise to ./static for development.
const fileModule = process.env.S3_BUCKET
  ? [
      {
        resolve: "@medusajs/medusa/file",
        options: {
          providers: [
            {
              resolve: "@medusajs/medusa/file-s3",
              id: "s3",
              options: {
                file_url: required("S3_FILE_URL"),
                access_key_id: required("S3_ACCESS_KEY_ID"),
                secret_access_key: required("S3_SECRET_ACCESS_KEY"),
                region: process.env.S3_REGION || "auto",
                bucket: process.env.S3_BUCKET,
                endpoint: process.env.S3_ENDPOINT,
                additional_client_config: {
                  forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
                },
              },
            },
          ],
        },
      },
    ]
  : []

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl,
    workerMode: process.env.MEDUSA_WORKER_MODE as
      | "shared"
      | "worker"
      | "server"
      | undefined,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret,
      cookieSecret,
    },
    cookieOptions: {
      secure: isProduction,
      sameSite: "lax",
    },
  },
  admin: {
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    backendUrl: process.env.MEDUSA_BACKEND_URL,
  },
  modules: [
    ...redisModules,
    ...fileModule,
    // Custom modules (src/modules). Medusa's own RBAC and Audit modules need a
    // paid Medusa licence key, so staff roles and the audit trail are ours.
    { resolve: "./src/modules/staff-access" },
    { resolve: "./src/modules/audit-trail" },
    { resolve: "./src/modules/product-details" },
  ],
})
