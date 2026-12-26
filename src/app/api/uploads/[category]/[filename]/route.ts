import path from 'path';
import { NextResponse } from 'next/server';
import { getStoredObject, isStoredObjectNotFound } from '@/lib/object-storage';
import type { UploadCategory } from '@/lib/uploads';

const ALLOWED_CATEGORIES = new Set(['avatars', 'branding', 'team', 'demo-hub', 'blog', 'testimonials']);
const SAFE_FILENAME_REGEX = /^[0-9a-f-]+\.(png|jpg|jpeg|webp|gif)$/i;

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function isUploadCategory(category: string): category is UploadCategory {
  return ALLOWED_CATEGORIES.has(category);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ category: string; filename: string }> }
) {
  const { category, filename } = await context.params;
  if (!isUploadCategory(category) || !SAFE_FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  const safeName = path.basename(filename);
  const ext = path.extname(safeName).toLowerCase();
  let buffer: Uint8Array;

  try {
    buffer = await getStoredObject(`${category}/${safeName}`);
  } catch (error) {
    if (isStoredObjectNotFound(error)) {
      return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    }
    throw error;
  }

  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

