const MOST_PIXELS_ACROSS = 4096;

const isSize = (marker) => marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
// Camera details, location, previews and comments. Adobe's (0xee) is kept, since it affects colour.
const isExtra = (marker) =>
  marker === 0xfe || (marker >= 0xe0 && marker <= 0xef && marker !== 0xee);

/** Where the picture data after a scan header stops: the next real marker. */
function findScanEnd(data, start) {
  for (let i = start; i + 1 < data.length; i += 1) {
    const next = data[i + 1];
    const isData = next === 0x00 || next === 0xff || (next >= 0xd0 && next <= 0xd7);
    if (data[i] === 0xff && !isData) return i;
  }
  return data.length;
}

/**
 * Rebuilds a JPEG with only what is needed to draw it, so no location or camera details are kept,
 * nor anything added after the picture. Returns null if it is not a JPEG of a reasonable size.
 */
export function cleanJpeg(data) {
  if (!Buffer.isBuffer(data) || data.length < 4 || data.readUInt16BE(0) !== 0xffd8) return null;
  const kept = [data.subarray(0, 2)];
  let size = null;
  let hasScan = false;
  let at = 2;

  while (at + 4 <= data.length || data[at + 1] === 0xd9) {
    if (data[at] !== 0xff) return null;
    const marker = data[at + 1];
    if (marker === 0xff) {
      at += 1; // Padding before a marker.
      continue;
    }
    if (marker === 0xd9) {
      kept.push(data.subarray(at, at + 2));
      return size && hasScan ? { ...size, data: Buffer.concat(kept) } : null;
    }
    const length = data.readUInt16BE(at + 2);
    let end = at + 2 + length;
    if (length < 2 || end > data.length) return null;
    if (isSize(marker)) {
      if (length < 8) return null;
      size = { height: data.readUInt16BE(at + 5), width: data.readUInt16BE(at + 7) };
      const sides = [size.width, size.height];
      if (sides.some((side) => side === 0 || side > MOST_PIXELS_ACROSS)) return null;
    }
    if (marker === 0xda) {
      hasScan = true;
      end = findScanEnd(data, end);
    }
    if (!isExtra(marker)) kept.push(data.subarray(at, end));
    at = end;
  }
  return null;
}
