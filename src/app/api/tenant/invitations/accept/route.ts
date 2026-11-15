import { NextRequest, NextResponse } from 'next/server';
import { TenantService } from '@/lib/tenant/tenant-service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, userId, userName } = body;

    if (!token || !userId) {
      return NextResponse.json({ success: false, error: 'token and userId are required.' }, { status: 400 });
    }

    const res = TenantService.acceptInvitation({
      token,
      userId,
      userName: userName || 'Team Member'
    });

    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: res.membership });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
