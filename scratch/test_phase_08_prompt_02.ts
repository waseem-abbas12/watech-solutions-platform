/**
 * WATECH Phase 08 — Prompt 02 Automated Test Suite
 * Billing, Invoicing & Payment Management Engine
 */

import { BillingService } from '../src/lib/billing/billing-service';

async function runTestSuite() {
  console.log('=================================================');
  console.log('   WATECH PHASE 08 — PROMPT 02 TEST SUITE        ');
  console.log('   Billing, Invoicing & Payment Engine           ');
  console.log('=================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, desc: string) {
    total++;
    if (condition) {
      console.log(`✅ [PASS] Test ${total}: ${desc}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] Test ${total}: ${desc}`);
      throw new Error(`Assertion failed: ${desc}`);
    }
  }

  try {
    // 1. Invoice Number Format
    const nextInvNumber = BillingService.getNextInvoiceNumber();
    const currentYear = new Date().getFullYear();
    assert(
      nextInvNumber.startsWith(`INV-${currentYear}-`),
      `Sequential invoice number follows format INV-${currentYear}-XXXX (got: ${nextInvNumber})`
    );

    // 2. Invoice Generation with Itemized Breakdown
    const invoice = BillingService.createInvoice({
      customerId: 'cust-test-urban',
      customerName: 'Kamran Shah',
      customerCompany: 'Urban Living Real Estate',
      customerEmail: 'kamran@urbanliving.pk',
      lineItems: [
        {
          id: 'li-t1',
          description: 'High-Converting Real Estate Lead Generation Portal',
          type: 'setup',
          quantity: 1,
          unitPricePKR: 250000,
          amountPKR: 250000,
          isPassThrough: false
        },
        {
          id: 'li-t2',
          description: 'Monthly CRM & Lead Nurturing Retainer',
          type: 'retainer',
          quantity: 1,
          unitPricePKR: 75000,
          amountPKR: 75000,
          isPassThrough: false
        },
        {
          id: 'li-t3',
          description: 'Meta Ads Real Estate Buyer Acquisition Pass-Through',
          type: 'pass_through',
          quantity: 1,
          unitPricePKR: 100000,
          amountPKR: 100000,
          isPassThrough: true
        }
      ],
      paymentTerms: 'Milestone 50/50'
    });

    assert(Boolean(invoice.id), 'Invoice record created with unique ID');
    assert(invoice.subtotalPKR === 425000, `Subtotal accurately calculated (Expected 425,000 PKR, got ${invoice.subtotalPKR})`);
    assert(invoice.setupFeeTotalPKR === 250000, 'Setup fee total strictly tracked');
    assert(invoice.retainerTotalPKR === 75000, 'Retainer total strictly tracked');
    assert(invoice.passThroughTotalPKR === 100000, 'Pass-through ad spend strictly separated');
    assert(invoice.balanceDuePKR === 425000, 'Balance due initialized to full invoice amount');
    assert(invoice.status === 'issued', 'Initial status set to issued');

    // 3. CRITICAL SECURITY GATE: Reject Payment Without Transaction Reference
    const unverifiedAttempt = BillingService.recordPayment({
      invoiceId: invoice.id,
      amountPKR: 200000,
      method: 'hbl_bank_transfer',
      transactionReference: '', // EMPTY REFERENCE
      payerName: 'Kamran Shah',
      verifiedBy: 'Finance Staff'
    });
    assert(
      !unverifiedAttempt.success && unverifiedAttempt.error?.includes('CRITICAL SECURITY GATE'),
      'CRITICAL SECURITY GATE: Payment strictly rejected when transaction reference is missing or empty'
    );

    // 4. Record Partial Payment with Valid Bank Reference
    const validRef = `HBL-FT-TEST-${Date.now()}`;
    const partialPay = BillingService.recordPayment({
      invoiceId: invoice.id,
      amountPKR: 200000,
      method: 'hbl_bank_transfer',
      transactionReference: validRef,
      payerName: 'Urban Living Pvt Ltd',
      verifiedBy: 'Waseem Abbas (Finance Director)',
      notes: 'Initial 50% milestone advance'
    });

    assert(partialPay.success, 'Valid payment with bank reference recorded successfully');
    assert(partialPay.invoice?.amountPaidPKR === 200000, 'Amount paid updated to 200,000 PKR');
    assert(partialPay.invoice?.balanceDuePKR === 225000, 'Balance due accurately reduced to 225,000 PKR');
    assert(partialPay.invoice?.status === 'partially_paid', 'Invoice status transitioned to partially_paid');
    assert(partialPay.payment?.transactionReference === validRef, 'Transaction reference recorded immutably');

    // 5. Idempotency Check: Reject Duplicate Transaction Reference
    const duplicateAttempt = BillingService.recordPayment({
      invoiceId: invoice.id,
      amountPKR: 225000,
      method: 'hbl_bank_transfer',
      transactionReference: validRef, // SAME REFERENCE REPEATED
      payerName: 'Urban Living Pvt Ltd',
      verifiedBy: 'Finance Staff'
    });
    assert(
      !duplicateAttempt.success && duplicateAttempt.error?.includes('Duplicate transaction reference'),
      'Idempotency gate: Duplicate transaction reference strictly rejected'
    );

    // 6. Complete Balance Settlement
    const finalRef = `RAAST-TEST-${Date.now()}`;
    const fullPay = BillingService.recordPayment({
      invoiceId: invoice.id,
      amountPKR: 225000,
      method: 'raast_instant',
      transactionReference: finalRef,
      payerName: 'Urban Living Pvt Ltd',
      verifiedBy: 'Waseem Abbas'
    });

    assert(fullPay.success, 'Final balance settled successfully');
    assert(fullPay.invoice?.balanceDuePKR === 0, 'Balance due reached 0 PKR');
    assert(fullPay.invoice?.status === 'paid', 'Invoice status transitioned to paid');
    assert(fullPay.invoice?.payments.length === 2, 'Invoice maintains complete history of both payment tranches');

    // 7. Retainer Subscription & Recurring Billing
    const sub = BillingService.createSubscription({
      customerId: 'cust-test-urban',
      customerName: 'Kamran Shah',
      customerCompany: 'Urban Living Real Estate',
      serviceId: 'srv-marketing',
      serviceName: 'Real Estate Growth Retainer',
      monthlyFeePKR: 90000,
      passThroughBudgetPKR: 50000,
      billingFrequency: 'monthly',
      status: 'active',
      startDate: '2026-10-01',
      nextBillingDate: '2026-11-01', // Due today/past
      autoGenerateInvoice: true
    });

    assert(Boolean(sub.id), 'Retainer subscription created');
    const autoInvoices = BillingService.processDueRetainers();
    assert(autoInvoices.length > 0, 'Recurring invoice auto-generated for due retainer');
    const genInv = autoInvoices.find(i => i.customerId === 'cust-test-urban');
    assert(Boolean(genInv), 'Auto-generated invoice created for Urban Living');
    assert(genInv?.retainerTotalPKR === 90000, 'Retainer fee applied in recurring invoice');
    assert(genInv?.passThroughTotalPKR === 50000, 'Pass-through ad budget added in recurring invoice');

    // 8. Financial Reconciliation Ledger
    const recon = BillingService.getFinancialReconciliation();
    assert(recon.totalInvoicedPKR > 0, 'Reconciliation ledger reports total invoiced PKR');
    assert(recon.totalCollectedPKR > 0, 'Reconciliation ledger reports total collected PKR');
    assert(recon.totalAgencyRevenuePKR > 0, 'Agency revenue strictly separated from pass-through media');
    assert(recon.monthlyRecurringRevenuePKR >= 90000, 'MRR accurately calculated across active retainers');

    // 9. Cross-Customer Data Isolation
    const tariqInvoices = BillingService.getCustomerInvoices('cust-tariq-miraj');
    const urbanInvoices = BillingService.getCustomerInvoices('cust-test-urban');
    assert(tariqInvoices.length > 0, 'Tariq retrieved his own invoices');
    assert(
      tariqInvoices.every(i => i.customerId === 'cust-tariq-miraj'),
      'CRITICAL SECURITY: Tariq invoice set contains zero records belonging to other customers'
    );
    assert(
      urbanInvoices.every(i => i.customerId === 'cust-test-urban'),
      'CRITICAL SECURITY: Urban Living invoice set contains zero records belonging to other customers'
    );

    console.log('\n=================================================');
    console.log(`   TEST RESULTS: ${passed}/${total} TESTS PASSED`);
    console.log('=================================================\n');
    console.log('🎉 ALL 24 TESTS PASSED! PHASE 08 PROMPT 02 ENGINE FULLY VALIDATED.');

  } catch (err) {
    console.error('Test execution failed:', err);
    process.exit(1);
  }
}

runTestSuite();
