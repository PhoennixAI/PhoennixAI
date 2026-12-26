import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const actionFilter = url.searchParams.get('action')?.trim();
  const fromParam = url.searchParams.get('from')?.trim();
  const toParam = url.searchParams.get('to')?.trim();
  const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize')) || 15));

  const now = new Date();
  const since15m = new Date(now.getTime() - 15 * 60 * 1000);

  const auditWhere: Record<string, unknown> = {};
  if (auth.admin.role !== 'SUPER_ADMIN') {
    auditWhere.adminUserId = auth.admin.id;
  }
  if (actionFilter) {
    auditWhere.OR = [
      { action: { contains: actionFilter, mode: 'insensitive' } },
      { details: { contains: actionFilter, mode: 'insensitive' } },
      { ipAddress: { contains: actionFilter, mode: 'insensitive' } },
    ];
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
      auditWhere.createdAt = createdAtFilter;
    }
  }

  const [auditLogs, auditTotalCount, lockedAccounts, recentIpFailures] = await Promise.all([
    prisma.securityAuditLog.findMany({
      where: auditWhere,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        adminUser: { select: { email: true, fullName: true } },
      },
    }),
    prisma.securityAuditLog.count({ where: auditWhere }),
    prisma.adminUser.findMany({
      where: { lockoutUntil: { gt: now }, deletedAt: null },
      select: {
        id: true,
        email: true,
        fullName: true,
        failedAttempts: true,
        lockoutUntil: true,
      },
    }),
    prisma.loginAttempt.groupBy({
      by: ['ipAddress'],
      where: {
        attemptType: 'LOGIN',
        success: false,
        cleared: false,
        timestamp: { gte: since15m },
      },
      _count: { _all: true },
    }),
  ]);

  const blockedIps = recentIpFailures
    .filter((row) => row._count._all >= 5)
    .map((row) => ({
      ipAddress: row.ipAddress,
      failuresIn15m: row._count._all,
      isBlocked: row._count._all >= 10,
    }));

  return NextResponse.json({
    auditLogs,
    auditTotalCount,
    auditPage: page,
    auditPageSize: pageSize,
    auditTotalPages: Math.max(1, Math.ceil(auditTotalCount / pageSize)),
    auditScope: auth.admin.role === 'SUPER_ADMIN' ? 'ALL' : 'SELF',
    lockedAccounts,
    blockedIps,
  });
}

