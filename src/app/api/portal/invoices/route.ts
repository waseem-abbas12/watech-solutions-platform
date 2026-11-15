import { NextRequest, NextResponse } from 'next/server';
import { CustomerPortalService } from '@/lib/portal/customer-service';
import { BillingService } from '@/lib/billing/billing-service';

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
      return NextResponse.json({ success: false, error: 'Unauthorized. Valid customer session token is required.' }, { status: 401 });
    }

    const invoices = BillingService.getCustomerInvoices(customerId);
    return NextResponse.json({ success: true, data: invoices, count: invoices.length });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { invoiceId, transactionReference, amountPKR, method, payerName, notes } = body;

    if (!invoiceId || !transactionReference || !amountPKR) {
      return NextResponse.json(
        { success: false, error: 'Invoice ID, Transaction Reference ID, and Amount are required.' },
        { status: 400 }
      );
    }

    // Submit payment notification
    const result = BillingService.recordPayment({
      invoiceId,
      amountPKR: Number(amountPKR),
      method: method || 'hbl_bank_transfer',
      transactionReference,
      payerName: payerName || 'Customer Portal Submission',
      verifiedBy: 'Pending Admin Bank Reconciliation',
      notes: notes ? `Customer submitted: ${notes}` : 'Customer portal proof submission'
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: result.invoice, payment: result.payment });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
