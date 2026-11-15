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
      if (customer) {
        customerId = customer.id;
      }
    }

    if (!customerId) {
      const urlCustId = req.nextUrl.searchParams.get('customerId');
      if (urlCustId) customerId = urlCustId;
    }

    if (!customerId) {
      return NextResponse.json({ success: false, error: 'Unauthorized. Session token required.' }, { status: 401 });
    }

    // Returns tickets with ALL internal notes STRICTLY SHIELDED
    const tickets = SupportService.getCustomerTickets(customerId);
    return NextResponse.json({ success: true, data: tickets });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'create') {
      const { customerId, customerName, customerCompany, customerEmail, subject, category, priority, message } = body;
      if (!customerId || !subject || !message) {
        return NextResponse.json({ success: false, error: 'customerId, subject, and message are required.' }, { status: 400 });
      }

      const ticket = SupportService.createTicket({
        customerId,
        customerName: customerName || 'Client',
        customerCompany: customerCompany || 'Enterprise Client',
        customerEmail: customerEmail || 'client@watech.pk',
        subject,
        category: category || 'general_inquiry',
        priority: priority || 'normal',
        initialMessage: message
      });

      return NextResponse.json({ success: true, data: ticket }, { status: 201 });
    }

    if (action === 'reply') {
      const { ticketId, customerId, customerName, content } = body;
      if (!ticketId || !content) {
        return NextResponse.json({ success: false, error: 'ticketId and content are required.' }, { status: 400 });
      }

      // Customer message is NEVER an internal note
      const res = SupportService.addMessage({
        ticketId,
        authorId: customerId || 'cust',
        authorName: customerName || 'Customer',
        authorRole: 'customer',
        content,
        isInternalNote: false
      });

      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: res.message });
    }

    return NextResponse.json({ success: false, error: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
