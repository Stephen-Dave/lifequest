import { ApiError } from '../../lib/api.js';

const LONGEST_SIDE = 1600;

/** Redraws a picture as a smaller JPEG. This also leaves behind its location and camera details. */
export async function shrinkPicture(file) {
  let picture;
  try {
    picture = await createImageBitmap(file);
  } catch {
    throw new ApiError(400, 'This picture could not be opened. Try a JPEG or PNG.');
  }
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const context = canvas.getContext('2d');
  // JPEG has no transparency, which would otherwise turn black.
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
  if (!blob) throw new ApiError(400, 'This picture could not be prepared. Try another one.');
  return blob;
}
