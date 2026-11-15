import { NextRequest, NextResponse } from 'next/server';
import { BillingService } from '@/lib/billing/billing-service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = BillingService.recordPayment(body);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }
    return NextResponse.json({ success: true, data: result.invoice, payment: result.payment });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
