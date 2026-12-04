import { drizzle } from "drizzle-orm/node-postgres";
import { attachDatabasePool } from "@neon/functions";
import { Pool } from "pg";

import * as schema from "../db/schema";

/**
 * Shared database helper — Stage 9 Phase 9.1a.
 *
 * Module-scope pool reused across requests on the same isolate, small `max`
 * (each isolate keeps its own pool) and `attachDatabasePool` so an idle
 * disconnect cannot crash the isolate (neon-functions skill, Connecting to
 * Postgres). The runtime injects `DATABASE_URL` (pooled) automatically on a
 * Neon branch. Mirrors the pattern proven by the auth Function in 8.3.
 */
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
attachDatabasePool(pool);

/** Drizzle instance bound to the shared pool, typed with the full schema. */
export const db = drizzle(pool, { schema });
