import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { parseJsonBody } from '@/lib/validation';
import { restoreSoftDeletedRecord, TRASH_ENTITY_TYPES } from '@/lib/trash';
import { getClientIp, getUserAgent, logSecurityAudit } from '@/lib/security';

const trashActionSchema = z.object({
  entityType: z.enum(TRASH_ENTITY_TYPES),
  id: z.string().min(1, 'Record ID is required.'),
});

export async function POST(request: Request) {
  const auth = await requireAdmin(['SUPER_ADMIN']);
  if (auth.error) return auth.error;

  const parsed = await parseJsonBody(request, trashActionSchema);
  if (parsed.error) return parsed.error;

  const label = await restoreSoftDeletedRecord(parsed.data.entityType, parsed.data.id);
  if (!label) {
    return NextResponse.json(
      { error: 'Soft-deleted record not found or already active.' },
      { status: 404 }
    );
  }

  await logSecurityAudit({
    adminUserId: auth.admin.id,
    action: 'RECORD_RESTORED',
    ipAddress: getClientIp(request),
    userAgent: getUserAgent(request),
    details: `Super Admin restored ${parsed.data.entityType} (${parsed.data.id}): "${label}"`,
  });

  return NextResponse.json({ ok: true, restoredLabel: label });
}

