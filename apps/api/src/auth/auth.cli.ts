// Loaded only by the Better Auth CLI (`auth:generate`). It runs outside Nest,
// so it loads and validates the environment itself.
import 'dotenv/config';
import { createDatabase } from '../db/database.js';
import { validateEnv } from '../env.js';
import { createAuth } from './auth.config.js';

const env = validateEnv(process.env);

export const auth = createAuth(env, createDatabase(env.DATABASE_URL));
