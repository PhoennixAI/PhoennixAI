import { NextResponse } from 'next/server';
import { LeadStatus, SubmissionType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const typeParam = url.searchParams.get('type');
  const statusParam = url.searchParams.get('status');
  const q = url.searchParams.get('q')?.trim();
  const fromParam = url.searchParams.get('from')?.trim();
  const toParam = url.searchParams.get('to')?.trim();
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const pageSize = Math.min(500, Math.max(1, Number(url.searchParams.get('pageSize')) || 15));

  const where: Record<string, unknown> = { deletedAt: null };
  if (typeParam && Object.values(SubmissionType).includes(typeParam as SubmissionType)) {
    where.type = typeParam as SubmissionType;
  }
  if (statusParam && Object.values(LeadStatus).includes(statusParam as LeadStatus)) {
    where.status = statusParam as LeadStatus;
  }
  if (fromParam || toParam) {
    const createdAtFilter: { gte?: Date; lte?: Date } = {};
    if (fromParam) {
      const fromDate = new Date(`${fromParam}T00:00:00.000Z`);
      if (!Number.isNaN(fromDate.getTime())) createdAtFilter.gte = fromDate;
    }
    if (toParam) {
      const toDate = new Date(`${toParam}T23:59:59.999Z`);
      if (!Number.isNaN(toDate.getTime())) createdAtFilter.lte = toDate;
    }
    if (createdAtFilter.gte || createdAtFilter.lte) {
      where.createdAt = createdAtFilter;
    }
  }
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { companyName: { contains: q, mode: 'insensitive' } },
      { referenceCode: { contains: q, mode: 'insensitive' } },
      { summary: { contains: q, mode: 'insensitive' } },
      { payloadJson: { contains: q, mode: 'insensitive' } },
    ];
  }

  const [items, totalCount, counts] = await Promise.all([
    prisma.inboundSubmission.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.inboundSubmission.count({ where }),
    prisma.inboundSubmission.groupBy({
      by: ['type'],
      where: { deletedAt: null },
      _count: { _all: true },
    }),
  ]);

  const typeCounts: Record<string, number> = { ALL: 0 };
  for (const t of Object.values(SubmissionType)) {
    typeCounts[t] = 0;
  }
  for (const row of counts) {
    typeCounts[row.type] = row._count._all;
    typeCounts.ALL += row._count._all;
  }

  return NextResponse.json({
    items,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
    typeCounts,
  });
}

