/**
 * Re-export — Stage 9 Phase 9.1a.
 *
 * The Better Auth instance moved to `backend/lib/auth` so the Stage 9 data
 * Functions can import the same instance for server-side session
 * verification. The auth Function keeps its module shape (`./auth`
 * exporting `auth`) unchanged.
 */
export { auth } from "../../lib/auth";
