import { NextResponse } from 'next/server';
import { LeadStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const updateSubmissionSchema = z.object({
  status: z.nativeEnum(LeadStatus).optional(),
  internalNotes: z.string().max(4000).optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const parsed = await parseJsonBody(request, updateSubmissionSchema);
  if (parsed.error) return parsed.error;

  const existing = await prisma.inboundSubmission.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
  }

  const updated = await prisma.inboundSubmission.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.internalNotes !== undefined
        ? { internalNotes: parsed.data.internalNotes }
        : {}),
      reviewedBy: auth.admin.email,
    },
  });

  return NextResponse.json({ item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const existing = await prisma.inboundSubmission.findUnique({ where: { id } });
  if (!existing || existing.deletedAt !== null) {
    return NextResponse.json({ error: 'Submission not found.' }, { status: 404 });
  }

  await prisma.inboundSubmission.update({
    where: { id },
    data: {
      deletedAt: new Date(),
      deletedBy: auth.admin.email,
    },
  });

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'SUBMISSION_SOFT_DELETED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Soft-deleted ${existing.type} submission ${existing.referenceCode}`,
  });

  return NextResponse.json({ ok: true });
}
