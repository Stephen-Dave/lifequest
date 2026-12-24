import { z } from 'zod';
import { TYPE_AREAS } from './models.js';

const name = z.string().trim().min(1, 'Enter a name.').max(40, 'Use a shorter name.');

export const createTypeSchema = z.strictObject({ area: z.enum(TYPE_AREAS), name });
export const updateTypeSchema = z.strictObject({ name, archived: z.boolean() }).partial();

/** For an item's `type`: one of the built-in types, or the ID of a person's own. */
export const itemType = (builtIn) =>
  z.union(
    [z.enum(builtIn), z.string().regex(/^[0-9a-f]{24}$/, 'Choose a type.')],
    'Choose a type.',
  );
