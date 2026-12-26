import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody, slugify, teamMemberSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  if (!prisma.teamMember) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for TeamMember. Please restart the Next.js server (`npm run dev`).',
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, teamMemberSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Team member not found.' }, { status: 404 });
    }

    let slug = existing.slug;
    if (d.slug && d.slug !== existing.slug) {
      const candidate = slugify(d.slug) || existing.slug;
      const conflict = await prisma.teamMember.findFirst({
        where: { slug: candidate, id: { not: id } },
      });
      if (!conflict) {
        slug = candidate;
      }
    }

    const updated = await prisma.teamMember.update({
      where: { id },
      data: {
        slug,
        name: d.name,
        role: d.role,
        specialty: d.specialty,
        bio: d.bio,
        imageUrl: d.imageUrl,
        linkedinUrl: d.linkedinUrl ?? null,
        email: d.email ?? null,
        isPublished: d.isPublished,
        sortOrder: d.sortOrder,
      },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'TEAM_MEMBER_UPDATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Updated team member: "${updated.name}" (${updated.role})`,
    });

    if (updated.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Team Member',
        title: `${updated.name} — ${updated.role}`,
        publicPath: '/teams',
      });
    }

    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('[api/admin/team PUT] Error:', err);
    return NextResponse.json(
      { error: 'Failed to update team member in database.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  if (!prisma.teamMember) {
    return NextResponse.json(
      {
        error:
          'Database client is out of date for TeamMember. Please restart the Next.js server (`npm run dev`).',
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  try {
    const existing = await prisma.teamMember.findUnique({ where: { id } });
    if (!existing || existing.deletedAt !== null) {
      return NextResponse.json({ error: 'Team member not found.' }, { status: 404 });
    }

    await prisma.teamMember.update({
      where: { id },
      data: { deletedAt: new Date(), deletedBy: auth.admin.email },
    });

    await logSecurityAudit({
      adminUserId: auth.admin.id,
      action: 'TEAM_MEMBER_SOFT_DELETED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Soft-deleted team member: "${existing.name}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/admin/team DELETE] Error:', err);
    return NextResponse.json(
      { error: 'Failed to delete team member.' },
      { status: 500 }
    );
  }
}
