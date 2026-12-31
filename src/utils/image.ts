/**
 * Turn a chosen image file into something we can store and show.
 *
 * Photos straight off a phone are 4–8 MB; a portfolio needs them sharp, not
 * enormous. This downscales to a sensible long edge and re-encodes as JPEG, so
 * a piece of work can carry its own picture without bloating the record.
 */
export async function fileToDataUri(file: File, maxEdge = 1280): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot process images.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', 0.82);
}

/** Rough byte size of a data URI, for a friendly "too large" message. */
export function dataUriBytes(dataUri: string): number {
  const base64 = dataUri.split(',')[1] ?? '';
  return Math.round((base64.length * 3) / 4);
}
