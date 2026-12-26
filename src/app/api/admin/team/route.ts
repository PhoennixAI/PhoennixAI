import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody, slugify, teamMemberSchema } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';
import { notifyAdminsOfPublishedContent } from '@/lib/notifications';
import { DEFAULT_TEAM_MEMBERS } from '@/data/teamMembers';

export async function GET() {
  const auth = await requireAdmin();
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

  try {
    const total = await prisma.teamMember.count();
    if (total === 0) {
      await prisma.teamMember.createMany({
        data: DEFAULT_TEAM_MEMBERS.map((m) => ({
          slug: m.slug,
          name: m.name,
          role: m.role,
          specialty: m.specialty,
          bio: m.bio,
          imageUrl: m.imageUrl,
          linkedinUrl: m.linkedinUrl ?? null,
          email: m.email ?? null,
          isPublished: m.isPublished,
          sortOrder: m.sortOrder,
        })),
      });
    }

    const items = await prisma.teamMember.findMany({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error('[api/admin/team GET] Error:', err);
    return NextResponse.json(
      { error: 'Failed to load team members from database.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

  const parsed = await parseJsonBody(request, teamMemberSchema);
  if (parsed.error) return parsed.error;

  const d = parsed.data;
  try {
    const baseSlug = slugify(d.slug || d.name) || 'team-member';
    let slug = baseSlug;
    const conflict = await prisma.teamMember.findUnique({ where: { slug } });
    if (conflict) {
      slug = `${baseSlug}-${Date.now().toString(36)}`;
    }

    const created = await prisma.teamMember.create({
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
      action: 'TEAM_MEMBER_CREATED',
      ipAddress: getClientIp(request),
      userAgent: getUserAgent(request),
      details: `Created team member: "${created.name}" (${created.role})`,
    });

    if (created.isPublished) {
      void notifyAdminsOfPublishedContent({
        actorId: auth.admin.id,
        actorName: auth.admin.fullName,
        contentType: 'Team Member',
        title: `${created.name} — ${created.role}`,
        publicPath: '/teams',
      });
    }

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('[api/admin/team POST] Error:', err);
    return NextResponse.json(
      { error: 'Failed to save team member to database.' },
      { status: 500 }
    );
  }
}
