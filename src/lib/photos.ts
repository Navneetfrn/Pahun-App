/**
 * Photos leave the phone without their hidden details. A camera photo carries EXIF data:
 * the GPS location where it was taken (often the artisan's home), the phone model and the
 * time. Re-drawing the picture from its pixels and saving a fresh JPEG keeps none of it.
 */
import * as ImageManipulator from 'expo-image-manipulator';

/** Longest side we send. Big enough for a craft photo; keeps uploads small on slow networks. */
const MAX_SIDE = 2000;

/** A clean JPEG of the photo at `uri` (no EXIF, no location), as a data: URL. */
export async function cleanPhotoDataUrl(uri: string, size?: { width?: number; height?: number }) {
  const w = size?.width ?? 0;
  const h = size?.height ?? 0;
  const resize = w >= h ? (w > MAX_SIDE ? [{ resize: { width: MAX_SIDE } }] : []) : h > MAX_SIDE ? [{ resize: { height: MAX_SIDE } }] : [];
  const out = await ImageManipulator.manipulateAsync(uri, resize, { compress: 0.75, format: ImageManipulator.SaveFormat.JPEG, base64: true });
  if (!out.base64) throw new Error('Could not prepare the photo. Try again.');
  return `data:image/jpeg;base64,${out.base64}`;
}
