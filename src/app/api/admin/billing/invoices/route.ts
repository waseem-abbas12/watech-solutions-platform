import { NextRequest, NextResponse } from 'next/server';
import { BillingService } from '@/lib/billing/billing-service';

export async function GET() {
  try {
    const invoices = BillingService.getAllInvoices();
    return NextResponse.json({ success: true, data: invoices, count: invoices.length });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.customerId || !body.customerName || !body.lineItems || !Array.isArray(body.lineItems)) {
      return NextResponse.json(
        { success: false, error: 'customerId, customerName, and lineItems are required.' },
        { status: 400 }
      );
    }

    const invoice = BillingService.createInvoice(body);
    return NextResponse.json({ success: true, data: invoice }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
