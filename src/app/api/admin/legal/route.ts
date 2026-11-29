import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { ensureLegalDocumentsSeeded } from '@/lib/legal';
import { LEGAL_SLUGS } from '@/data/legalDocuments';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  await ensureLegalDocumentsSeeded();
  const rows = await prisma.legalDocument.findMany();
  const orderIndex = new Map<string, number>(LEGAL_SLUGS.map((s, idx) => [s, idx]));
  rows.sort((a, b) => (orderIndex.get(a.slug) ?? 99) - (orderIndex.get(b.slug) ?? 99));

  return NextResponse.json({ items: rows });
}

