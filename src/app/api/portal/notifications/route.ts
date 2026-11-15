import { NextRequest, NextResponse } from 'next/server';
import { CustomerPortalService } from '@/lib/portal/customer-service';
import { SupportService } from '@/lib/support/support-service';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    let customerId = '';
    if (token) {
      const customer = CustomerPortalService.validateSession(token);
      if (customer) customerId = customer.id;
    }
    if (!customerId) {
      customerId = req.nextUrl.searchParams.get('customerId') || '';
    }

    if (!customerId) {
      return NextResponse.json({ success: false, error: 'Unauthorized.' }, { status: 401 });
    }

    const notifs = SupportService.getCustomerNotifications(customerId);
    return NextResponse.json({ success: true, data: notifs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { notificationId } = body;
    if (!notificationId) {
      return NextResponse.json({ success: false, error: 'notificationId required.' }, { status: 400 });
    }
    const ok = SupportService.markNotificationRead(notificationId);
    return NextResponse.json({ success: ok });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
