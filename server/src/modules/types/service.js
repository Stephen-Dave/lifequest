import { HttpError } from '../../middleware/errors.js';
import { CustomType } from './models.js';

const invalid = (field, message) =>
  new HttpError(400, 'Check the highlighted fields.', { [field]: message });

const toPublicType = ({ id, area, name, archived }) => ({ id, area, name, archived });

/** A person's own types in every area, by name. */
export async function listTypes(userId) {
  const types = await CustomType.find({ userId });
  return types.map(toPublicType).sort((a, b) => a.name.localeCompare(b.name));
}

async function saveType(type) {
  const { userId, area, name } = type;
  const twin = (await CustomType.find({ userId, area })).find(
    (other) => other.id !== type.id && other.name.toLowerCase() === name.toLowerCase(),
  );
  if (twin) {
    throw invalid(
      'name',
      twin.archived ? 'This is archived. You can restore it.' : 'You already have this type.',
    );
  }
  return toPublicType(await type.save());
}

export const createType = (userId, values) => saveType(new CustomType({ ...values, userId }));

export async function updateType(userId, id, values) {
  const type = await CustomType.findOne({ _id: id, userId });
  if (!type) throw new HttpError(404, 'This type no longer exists.');
  return saveType(type.set(values));
}

/** Refuses an item's type unless it is built in or the person's own. Archived ones may stay. */
export async function requireType(userId, area, type, builtIn) {
  if (builtIn.includes(type)) return;
  if (!(await CustomType.exists({ _id: type, userId, area }))) {
    throw invalid('type', 'Choose a type.');
  }
}
