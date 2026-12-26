import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';

const ALLOWED_CATEGORIES = new Set(['avatars', 'branding', 'team', 'demo-hub', 'blog', 'testimonials']);
const SAFE_FILENAME_REGEX = /^[0-9a-f-]+\.(png|jpg|jpeg|webp|gif)$/i;

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ category: string; filename: string }> }
) {
  const { category, filename } = await context.params;
  if (!ALLOWED_CATEGORIES.has(category) || !SAFE_FILENAME_REGEX.test(filename)) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  const safeName = path.basename(filename);
  const fullPath = path.join(process.cwd(), 'storage', 'uploads', category, safeName);
  const ext = path.extname(safeName).toLowerCase();

  try {
    const buffer = await fs.readFile(fullPath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': MIME_MAP[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
  }
}

