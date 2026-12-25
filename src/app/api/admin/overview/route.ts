import { NextResponse } from 'next/server';
import { SubmissionType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const now = new Date();
  const since24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const since15m = new Date(now.getTime() - 15 * 60 * 1000);
  const notDeleted = { deletedAt: null };

  const [
    submissionGroups,
    recentSubmissions,
    blogCounts,
    caseStudyCount,
    careerCounts,
    whiteLabelCount,
    faqCount,
    failedLogins24h,
    lockedAccountsCount,
    adminsWith2fa,
    totalAdmins,
    recentAuditLogs,
    ipFailureGroups,
    campaignsSent,
    deletedSubCount,
    deletedPostCount,
    deletedStudyCount,
    deletedRoleCount,
    deletedTplCount,
    deletedFaqCount,
    deletedTeamCount,
    deletedDemoSlideCount,
    deletedDemoItemCount,
    deletedCampaignCount,
    deletedUserCount,
  ] = await Promise.all([
    prisma.inboundSubmission.groupBy({
      by: ['type', 'status'],
      where: notDeleted,
      _count: { _all: true },
    }),
    prisma.inboundSubmission.findMany({
      where: notDeleted,
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        referenceCode: true,
        type: true,
        status: true,
        fullName: true,
        email: true,
        companyName: true,
        sourcePage: true,
        summary: true,
        cvFileName: true,
        createdAt: true,
      },
    }),
    prisma.blogPost.groupBy({
      by: ['isPublished'],
      where: notDeleted,
      _count: { _all: true },
    }),
    prisma.caseStudy.count({ where: { isPublished: true, deletedAt: null } }),
    prisma.careerRole.groupBy({
      by: ['isActive'],
      where: notDeleted,
      _count: { _all: true },
    }),
    prisma.whiteLabelTemplate.count({ where: { isPublished: true, deletedAt: null } }),
    prisma.faqItem.count({ where: { isPublished: true, deletedAt: null } }),
    prisma.loginAttempt.count({
      where: { success: false, timestamp: { gte: since24h } },
    }),
    prisma.adminUser.count({
      where: { lockoutUntil: { gt: now }, deletedAt: null },
    }),
    prisma.adminUser.count({
      where: { isActive: true, twoFactorEnabled: true, deletedAt: null },
    }),
    prisma.adminUser.count({
      where: { isActive: true, deletedAt: null },
    }),
    prisma.securityAuditLog.findMany({
      where: auth.admin.role === 'SUPER_ADMIN' ? {} : { adminUserId: auth.admin.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        adminUser: {
          select: { email: true, fullName: true },
        },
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
    prisma.newsCampaign.count({ where: { status: 'SENT', deletedAt: null } }),
    prisma.inboundSubmission.count({ where: { deletedAt: { not: null } } }),
    prisma.blogPost.count({ where: { deletedAt: { not: null } } }),
    prisma.caseStudy.count({ where: { deletedAt: { not: null } } }),
    prisma.careerRole.count({ where: { deletedAt: { not: null } } }),
    prisma.whiteLabelTemplate.count({ where: { deletedAt: { not: null } } }),
    prisma.faqItem.count({ where: { deletedAt: { not: null } } }),
    prisma.teamMember
      ? prisma.teamMember.count({ where: { deletedAt: { not: null } } }).catch(() => 0)
      : Promise.resolve(0),
    prisma.demoCarouselSlide
      ? prisma.demoCarouselSlide.count({ where: { deletedAt: { not: null } } }).catch(() => 0)
      : Promise.resolve(0),
    prisma.demoHubItem
      ? prisma.demoHubItem.count({ where: { deletedAt: { not: null } } }).catch(() => 0)
      : Promise.resolve(0),
    prisma.newsCampaign.count({ where: { deletedAt: { not: null } } }),
    prisma.adminUser.count({ where: { deletedAt: { not: null } } }),
  ]);

  const byType: Record<string, { total: number; unread: number }> = {};
  for (const t of Object.values(SubmissionType)) {
    byType[t] = { total: 0, unread: 0 };
  }

  let totalSubmissions = 0;
  let unreadSubmissions = 0;
  for (const row of submissionGroups) {
    const count = row._count._all;
    totalSubmissions += count;
    byType[row.type].total += count;
    if (row.status === 'NEW') {
      unreadSubmissions += count;
      byType[row.type].unread += count;
    }
  }

  const publishedPosts = blogCounts.find((b) => b.isPublished)?._count._all ?? 0;
  const draftPosts = blogCounts.find((b) => !b.isPublished)?._count._all ?? 0;
  const activeRoles = careerCounts.find((c) => c.isActive)?._count._all ?? 0;
  const closedRoles = careerCounts.find((c) => !c.isActive)?._count._all ?? 0;
  const blockedIpsCount = ipFailureGroups.filter((g) => g._count._all >= 10).length;
  const softDeletedCount =
    deletedSubCount +
    deletedPostCount +
    deletedStudyCount +
    deletedRoleCount +
    deletedTplCount +
    deletedFaqCount +
    deletedTeamCount +
    deletedDemoSlideCount +
    deletedDemoItemCount +
    deletedCampaignCount +
    deletedUserCount;

  return NextResponse.json({
    kpis: {
      totalSubmissions,
      unreadSubmissions,
      byType,
      content: {
        publishedPosts,
        draftPosts,
        caseStudies: caseStudyCount,
        activeRoles,
        closedRoles,
        whiteLabelTemplates: whiteLabelCount,
        faqs: faqCount,
        campaignsSent,
      },
      security: {
        twoFactorEnabled: auth.admin.twoFactorEnabled,
        failedLogins24h,
        lockedAccountsCount,
        blockedIpsCount,
        adminsWith2fa,
        totalAdmins,
        softDeletedCount: auth.admin.role === 'SUPER_ADMIN' ? softDeletedCount : 0,
      },
    },
    recentSubmissions,
    recentAuditLogs,
    auditScope: auth.admin.role === 'SUPER_ADMIN' ? 'ALL' : 'SELF',
  });
}
