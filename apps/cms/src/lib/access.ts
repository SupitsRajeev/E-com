import type { Access, FieldAccess } from 'payload'

/** Any signed-in CMS user (admin or editor). */
export const authenticated: Access = ({ req }) => Boolean(req.user)

/** Admins only: user management and site-wide settings. */
export const isAdmin: Access = ({ req }) => req.user?.role === 'admin'

export const isAdminField: FieldAccess = ({ req }) => req.user?.role === 'admin'

/**
 * Public visitors see published documents only; signed-in editors see drafts
 * too (for preview).
 */
export const publishedOrAuthenticated: Access = ({ req }) => {
  if (req.user) {
    return true
  }
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true
