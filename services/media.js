import { supabase, unwrap } from '../lib/supabase';

export async function shrink(file, max = 1000) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / bitmap.width);
  const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width * scale, height: bitmap.height * scale });
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.75));
}

export async function uploadImage(bucket, userId, file) {
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  unwrap(await supabase.storage.from(bucket).upload(path, await shrink(file), { contentType: 'image/jpeg' }));
  return path;
}
