import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

export type UploadCategory = 'avatars' | 'branding' | 'team' | 'demo-hub' | 'blog' | 'testimonials';

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

/** Validates and stores an uploaded raster image under `storage/uploads/<category>/`. */
export async function saveUploadedImage(
  request: Request,
  category: UploadCategory
): Promise<{ url: string } | { error: string; status: number }> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return { error: 'Invalid multipart image upload.', status: 400 };
  }

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Please select an image file to upload.', status: 400 };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { error: 'Image must be 2MB or smaller.', status: 400 };
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return {
      error: 'Unsupported format. Please upload a PNG, JPG, WEBP, or GIF image.',
      status: 400,
    };
  }

  const filename = `${crypto.randomUUID()}${ext}`;
  const uploadDir = path.join(process.cwd(), 'storage', 'uploads', category);
  await fs.mkdir(uploadDir, { recursive: true });
  const arrayBuf = await file.arrayBuffer();
  await fs.writeFile(path.join(uploadDir, filename), Buffer.from(arrayBuf));

  return { url: `/api/uploads/${category}/${filename}` };
}

