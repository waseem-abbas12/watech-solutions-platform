import { NextRequest, NextResponse } from 'next/server';
import { TenantService } from '@/lib/tenant/tenant-service';

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('x-user-id') || req.nextUrl.searchParams.get('userId') || 'admin-waseem';
    const orgs = TenantService.getUserOrganizations(userId);
    return NextResponse.json({ success: true, data: orgs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, slug, ownerUserId, ownerEmail, ownerName, industry, currency } = body;

    if (!name || !ownerUserId || !ownerEmail) {
      return NextResponse.json(
        { success: false, error: 'name, ownerUserId, and ownerEmail are required.' },
        { status: 400 }
      );
    }

    const res = TenantService.createOrganization({
      name,
      slug,
      ownerUserId,
      ownerEmail,
      ownerName: ownerName || name,
      industry,
      currency
    });

    if (!res.success) {
      return NextResponse.json({ success: false, error: res.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: res.organization, member: res.member }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
