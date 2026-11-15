import { NextResponse } from 'next/server';
import { BillingService } from '@/lib/billing/billing-service';

export async function GET() {
  try {
    const report = BillingService.getFinancialReconciliation();
    return NextResponse.json({ success: true, data: report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
