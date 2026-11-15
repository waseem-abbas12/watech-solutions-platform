import { NextRequest, NextResponse } from 'next/server';
import { TenantService } from '@/lib/tenant/tenant-service';

export async function GET(req: NextRequest) {
  try {
    const orgId = req.nextUrl.searchParams.get('organizationId');
    if (!orgId) {
      return NextResponse.json({ success: false, error: 'organizationId is required.' }, { status: 400 });
    }

    const members = TenantService.getOrganizationMembers(orgId);
    return NextResponse.json({ success: true, data: members, count: members.length });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, organizationId, targetMemberId, newRole, actorUserId } = body;

    if (!organizationId || !targetMemberId || !actorUserId) {
      return NextResponse.json(
        { success: false, error: 'organizationId, targetMemberId, and actorUserId are required.' },
        { status: 400 }
      );
    }

    if (action === 'update_role') {
      if (!newRole) {
        return NextResponse.json({ success: false, error: 'newRole is required.' }, { status: 400 });
      }
      const res = TenantService.updateMemberRole({
        organizationId,
        targetMemberId,
        newRole,
        actorUserId
      });
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'remove_member') {
      const res = TenantService.removeMember({
        organizationId,
        targetMemberId,
        actorUserId
      });
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
