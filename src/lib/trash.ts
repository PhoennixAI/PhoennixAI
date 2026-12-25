import fs from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/prisma';

export const TRASH_ENTITY_TYPES = [
  'submission',
  'post',
  'case-study',
  'career',
  'white-label',
  'faq',
  'team-member',
  'testimonial',
  'demo-slide',
  'demo-item',
  'campaign',
  'admin-user',
] as const;

export type TrashEntityType = (typeof TRASH_ENTITY_TYPES)[number];

export interface TrashRecordItem {
  entityType: TrashEntityType;
  id: string;
  label: string;
  sublabel: string;
  deletedAt: Date;
  deletedBy: string | null;
}

/** Collects all soft-deleted records across CMS models for Super Admin inspection. */
export async function listSoftDeletedRecords(filterType?: string): Promise<TrashRecordItem[]> {
  const deletedWhere = { deletedAt: { not: null } } as const;
  const shouldLoad = (t: TrashEntityType) => !filterType || filterType === 'ALL' || filterType === t;

  const [subs, posts, studies, roles, tpls, faqs, teamMembers, testimonials, demoSlides, demoItems, campaigns, users] =
    await Promise.all([
    shouldLoad('submission')
      ? prisma.inboundSubmission.findMany({
          where: deletedWhere,
          select: {
            id: true,
            referenceCode: true,
            type: true,
            fullName: true,
            companyName: true,
            email: true,
            deletedAt: true,
            deletedBy: true,
          },
        })
      : Promise.resolve([]),
    shouldLoad('post')
      ? prisma.blogPost.findMany({
          where: deletedWhere,
          select: { id: true, title: true, slug: true, deletedAt: true, deletedBy: true },
        })
      : Promise.resolve([]),
    shouldLoad('case-study')
      ? prisma.caseStudy.findMany({
          where: deletedWhere,
          select: {
            id: true,
            clientName: true,
            metricHighlight: true,
            deletedAt: true,
            deletedBy: true,
          },
        })
      : Promise.resolve([]),
    shouldLoad('career')
      ? prisma.careerRole.findMany({
          where: deletedWhere,
          select: { id: true, displayName: true, team: true, deletedAt: true, deletedBy: true },
        })
      : Promise.resolve([]),
    shouldLoad('white-label')
      ? prisma.whiteLabelTemplate.findMany({
          where: deletedWhere,
          select: { id: true, modalTitle: true, slug: true, deletedAt: true, deletedBy: true },
        })
      : Promise.resolve([]),
    shouldLoad('faq')
      ? prisma.faqItem.findMany({
          where: deletedWhere,
          select: { id: true, question: true, deletedAt: true, deletedBy: true },
        })
      : Promise.resolve([]),
    shouldLoad('team-member') && prisma.teamMember
      ? prisma.teamMember
          .findMany({
            where: deletedWhere,
            select: { id: true, name: true, role: true, deletedAt: true, deletedBy: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
    shouldLoad('testimonial') && prisma.testimonial
      ? prisma.testimonial
          .findMany({
            where: deletedWhere,
            select: { id: true, name: true, role: true, deletedAt: true, deletedBy: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
    shouldLoad('demo-slide') && prisma.demoCarouselSlide
      ? prisma.demoCarouselSlide
          .findMany({
            where: deletedWhere,
            select: { id: true, title: true, ctaLabel: true, deletedAt: true, deletedBy: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
    shouldLoad('demo-item') && prisma.demoHubItem
      ? prisma.demoHubItem
          .findMany({
            where: deletedWhere,
            select: { id: true, title: true, slug: true, deletedAt: true, deletedBy: true },
          })
          .catch(() => [])
      : Promise.resolve([]),
    shouldLoad('campaign')
      ? prisma.newsCampaign.findMany({
          where: deletedWhere,
          select: { id: true, subject: true, status: true, deletedAt: true, deletedBy: true },
        })
      : Promise.resolve([]),
    shouldLoad('admin-user')
      ? prisma.adminUser.findMany({
          where: deletedWhere,
          select: { id: true, fullName: true, email: true, role: true, deletedAt: true, deletedBy: true },
        })
      : Promise.resolve([]),
  ]);

  const items: TrashRecordItem[] = [
    ...subs.map((r) => ({
      entityType: 'submission' as const,
      id: r.id,
      label: `${r.referenceCode} — ${r.companyName || r.fullName || r.email || 'Lead'}`,
      sublabel: `${r.type}${r.email ? ` · ${r.email}` : ''}`,
      deletedAt: r.deletedAt!,
      deletedBy: r.deletedBy,
    })),
    ...posts.map((p) => ({
      entityType: 'post' as const,
      id: p.id,
      label: p.title,
      sublabel: `Blog Post · /${p.slug}`,
      deletedAt: p.deletedAt!,
      deletedBy: p.deletedBy,
    })),
    ...studies.map((s) => ({
      entityType: 'case-study' as const,
      id: s.id,
      label: `${s.clientName} (${s.metricHighlight})`,
      sublabel: 'Case Study',
      deletedAt: s.deletedAt!,
      deletedBy: s.deletedBy,
    })),
    ...roles.map((r) => ({
      entityType: 'career' as const,
      id: r.id,
      label: r.displayName,
      sublabel: `Career Role · ${r.team}`,
      deletedAt: r.deletedAt!,
      deletedBy: r.deletedBy,
    })),
    ...tpls.map((t) => ({
      entityType: 'white-label' as const,
      id: t.id,
      label: t.modalTitle,
      sublabel: `White-Label Kit · /${t.slug}`,
      deletedAt: t.deletedAt!,
      deletedBy: t.deletedBy,
    })),
    ...faqs.map((f) => ({
      entityType: 'faq' as const,
      id: f.id,
      label: f.question,
      sublabel: 'Services FAQ',
      deletedAt: f.deletedAt!,
      deletedBy: f.deletedBy,
    })),
    ...teamMembers.map((m) => ({
      entityType: 'team-member' as const,
      id: m.id,
      label: m.name,
      sublabel: `Team Member · ${m.role}`,
      deletedAt: m.deletedAt!,
      deletedBy: m.deletedBy,
    })),
    ...testimonials.map((t) => ({
      entityType: 'testimonial' as const,
      id: t.id,
      label: t.name,
      sublabel: `Testimonial · ${t.role}`,
      deletedAt: t.deletedAt!,
      deletedBy: t.deletedBy,
    })),
    ...demoSlides.map((s) => ({
      entityType: 'demo-slide' as const,
      id: s.id,
      label: s.title,
      sublabel: `Demo Hub Slider · ${s.ctaLabel}`,
      deletedAt: s.deletedAt!,
      deletedBy: s.deletedBy,
    })),
    ...demoItems.map((d) => ({
      entityType: 'demo-item' as const,
      id: d.id,
      label: d.title,
      sublabel: `Demo Hub Product · /${d.slug}`,
      deletedAt: d.deletedAt!,
      deletedBy: d.deletedBy,
    })),
    ...campaigns.map((c) => ({
      entityType: 'campaign' as const,
      id: c.id,
      label: c.subject,
      sublabel: `News Campaign · ${c.status}`,
      deletedAt: c.deletedAt!,
      deletedBy: c.deletedBy,
    })),
    ...users.map((u) => ({
      entityType: 'admin-user' as const,
      id: u.id,
      label: `${u.fullName} (${u.email})`,
      sublabel: `Admin User · ${u.role}`,
      deletedAt: u.deletedAt!,
      deletedBy: u.deletedBy,
    })),
  ];

  items.sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
  return items;
}

/** Restores a soft-deleted record back into active state. Returns label or null if missing. */
export async function restoreSoftDeletedRecord(
  entityType: TrashEntityType,
  id: string
): Promise<string | null> {
  const clear = { deletedAt: null, deletedBy: null };

  switch (entityType) {
    case 'submission': {
      const row = await prisma.inboundSubmission.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.inboundSubmission.update({ where: { id }, data: clear });
      return row.referenceCode;
    }
    case 'post': {
      const row = await prisma.blogPost.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.blogPost.update({ where: { id }, data: clear });
      return row.title;
    }
    case 'case-study': {
      const row = await prisma.caseStudy.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.caseStudy.update({ where: { id }, data: clear });
      return row.clientName;
    }
    case 'career': {
      const row = await prisma.careerRole.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.careerRole.update({ where: { id }, data: clear });
      return row.displayName;
    }
    case 'white-label': {
      const row = await prisma.whiteLabelTemplate.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.whiteLabelTemplate.update({ where: { id }, data: clear });
      return row.modalTitle;
    }
    case 'faq': {
      const row = await prisma.faqItem.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.faqItem.update({ where: { id }, data: clear });
      return row.question.slice(0, 80);
    }
    case 'team-member': {
      const row = await prisma.teamMember.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.teamMember.update({ where: { id }, data: clear });
      return row.name;
    }
    case 'testimonial': {
      const row = await prisma.testimonial.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.testimonial.update({ where: { id }, data: clear });
      return row.name;
    }
    case 'demo-slide': {
      const row = await prisma.demoCarouselSlide.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.demoCarouselSlide.update({ where: { id }, data: clear });
      return row.title;
    }
    case 'demo-item': {
      const row = await prisma.demoHubItem.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.demoHubItem.update({ where: { id }, data: clear });
      return row.title;
    }
    case 'campaign': {
      const row = await prisma.newsCampaign.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.newsCampaign.update({ where: { id }, data: clear });
      return row.subject;
    }
    case 'admin-user': {
      const row = await prisma.adminUser.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.adminUser.update({
        where: { id },
        data: { ...clear, isActive: true },
      });
      return row.email;
    }
  }
}

/** Permanently purges an already soft-deleted record from MySQL (and deletes stored CVs). */
export async function purgeSoftDeletedRecord(
  entityType: TrashEntityType,
  id: string
): Promise<string | null> {
  switch (entityType) {
    case 'submission': {
      const row = await prisma.inboundSubmission.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      if (row.cvFilePath) {
        const fullPath = path.join(
          process.cwd(),
          'storage',
          'uploads',
          'cvs',
          path.basename(row.cvFilePath)
        );
        try {
          await fs.unlink(fullPath);
        } catch {
          // Ignore missing CV file on disk
        }
      }
      await prisma.inboundSubmission.delete({ where: { id } });
      return row.referenceCode;
    }
    case 'post': {
      const row = await prisma.blogPost.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.blogPost.delete({ where: { id } });
      return row.title;
    }
    case 'case-study': {
      const row = await prisma.caseStudy.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.caseStudy.delete({ where: { id } });
      return row.clientName;
    }
    case 'career': {
      const row = await prisma.careerRole.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.careerRole.delete({ where: { id } });
      return row.displayName;
    }
    case 'white-label': {
      const row = await prisma.whiteLabelTemplate.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.whiteLabelTemplate.delete({ where: { id } });
      return row.modalTitle;
    }
    case 'faq': {
      const row = await prisma.faqItem.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.faqItem.delete({ where: { id } });
      return row.question.slice(0, 80);
    }
    case 'team-member': {
      const row = await prisma.teamMember.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.teamMember.delete({ where: { id } });
      return row.name;
    }
    case 'testimonial': {
      const row = await prisma.testimonial.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.testimonial.delete({ where: { id } });
      return row.name;
    }
    case 'demo-slide': {
      const row = await prisma.demoCarouselSlide.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.demoCarouselSlide.delete({ where: { id } });
      return row.title;
    }
    case 'demo-item': {
      const row = await prisma.demoHubItem.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.demoHubItem.delete({ where: { id } });
      return row.title;
    }
    case 'campaign': {
      const row = await prisma.newsCampaign.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.newsCampaign.delete({ where: { id } });
      return row.subject;
    }
    case 'admin-user': {
      const row = await prisma.adminUser.findUnique({ where: { id } });
      if (!row || row.deletedAt === null) return null;
      await prisma.adminUser.delete({ where: { id } });
      return row.email;
    }
  }
}

