import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const submission = await prisma.inboundSubmission.findUnique({
    where: { id },
    select: { cvFileName: true, cvFilePath: true, deletedAt: true },
  });

  if (!submission || submission.deletedAt || !submission.cvFilePath) {
    return NextResponse.json({ error: 'CV file not found.' }, { status: 404 });
  }

  const safeStoredName = path.basename(submission.cvFilePath);
  const fullPath = path.join(process.cwd(), 'storage', 'uploads', 'cvs', safeStoredName);

  try {
    const buffer = await fs.readFile(fullPath);
    const downloadName = (submission.cvFileName || safeStoredName).replace(/["\\/\r\n]/g, '_');
    const ext = path.extname(downloadName).toLowerCase();
    const contentType =
      ext === '.pdf'
        ? 'application/pdf'
        : ext === '.docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : ext === '.doc'
        ? 'application/msword'
        : 'application/octet-stream';

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${downloadName}"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return NextResponse.json({ error: 'CV file missing from storage.' }, { status: 404 });
  }
}

