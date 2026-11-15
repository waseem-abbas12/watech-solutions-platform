import { NextRequest, NextResponse } from 'next/server';
import { SupportService } from '@/lib/support/support-service';

export async function GET() {
  try {
    const tickets = SupportService.getAllTicketsAdmin();
    return NextResponse.json({ success: true, data: tickets, count: tickets.length });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === 'reply') {
      const { ticketId, authorId, authorName, content, isInternalNote } = body;
      if (!ticketId || !content) {
        return NextResponse.json({ success: false, error: 'ticketId and content are required.' }, { status: 400 });
      }

      const res = SupportService.addMessage({
        ticketId,
        authorId: authorId || 'admin',
        authorName: authorName || 'WATECH Support',
        authorRole: isInternalNote ? 'admin' : 'support_agent',
        content,
        isInternalNote: Boolean(isInternalNote)
      });

      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: res.message });
    }

    if (action === 'status') {
      const { ticketId, status, staffName } = body;
      const success = SupportService.updateStatus(ticketId, status, staffName || 'Admin');
      return NextResponse.json({ success });
    }

    if (action === 'assign') {
      const { ticketId, agentName } = body;
      const success = SupportService.assignTicket(ticketId, agentName);
      return NextResponse.json({ success });
    }

    return NextResponse.json({ success: false, error: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
