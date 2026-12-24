import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  MONGODB_URI: z.string().min(1),
  SESSION_SECRET: z.string().min(32, 'must be at least 32 characters'),
  CLIENT_IP_HEADER: z.string().toLowerCase().optional(),
  ALLOW_REGISTRATION: z.enum(['true', 'false']).default('true'),
});

/** Reads settings from the environment and stops with a clear message if any are wrong. */
export function loadConfig(env = process.env) {
  const result = schema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Check server/.env:\n${problems.join('\n')}`);
  }
  const { data } = result;
  return {
    port: data.PORT,
    mongodbUri: data.MONGODB_URI,
    sessionSecret: data.SESSION_SECRET,
    clientIpHeader: data.CLIENT_IP_HEADER,
    allowRegistration: data.ALLOW_REGISTRATION === 'true',
    isProduction: data.NODE_ENV === 'production',
  };
}
