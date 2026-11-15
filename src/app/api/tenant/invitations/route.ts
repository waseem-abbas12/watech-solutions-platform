import { NextRequest, NextResponse } from 'next/server';
import { TenantService } from '@/lib/tenant/tenant-service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { organizationId, email, role, invitedByUserId, invitedByName, expiresInHours } = body;

    if (!organizationId || !email || !role || !invitedByUserId) {
      return NextResponse.json(
        { success: false, error: 'organizationId, email, role, and invitedByUserId are required.' },
        { status: 400 }
      );
    }

    const res = TenantService.createInvitation({
      organizationId,
      email,
      role,
      invitedByUserId,
      invitedByName: invitedByName || 'Team Admin',
      expiresInHours
    });

    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: res.invitation }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
