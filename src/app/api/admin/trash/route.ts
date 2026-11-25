import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listSoftDeletedRecords } from '@/lib/trash';

export async function GET(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN']);
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const typeFilter = url.searchParams.get('entityType')?.trim() || undefined;
  const items = await listSoftDeletedRecords(typeFilter);

  return NextResponse.json({ items });
}

