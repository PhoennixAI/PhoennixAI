import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { testGoogleSheetsConnection } from '@/lib/google-sheets';

export async function POST() {
  const auth = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  if (auth.error) return auth.error;

  const result = await testGoogleSheetsConnection();
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}

