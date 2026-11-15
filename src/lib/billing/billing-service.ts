/**
 * WATECH Billing & Invoicing Engine
 * Core Service Layer
 */

import fs from 'fs';
import path from 'path';
import {
  InvoiceRecord,
  InvoiceLineItem,
  PaymentTransactionRecord,
  RetainerSubscription,
  FinancialReconciliationReport,
  PaymentMethod
} from '@/types/billing';

const DATA_DIR = path.join(process.cwd(), 'data', 'billing');
const INVOICES_FILE = path.join(DATA_DIR, 'invoices.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');
const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'subscriptions.json');

const DEFAULT_BANK_DETAILS = {
  bankName: 'Habib Bank Limited (HBL) Corporate',
  accountTitle: 'WATECH SOLUTIONS SMC PVT LTD',
  iban: 'PK36HABB0001234567890123',
  raastId: 'raast@watech.pk',
  branchCode: '0421',
  swiftCode: 'HABBPKKA'
};

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON<T>(file: string, fallback: T): T {
  ensureDir();
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(file: string, data: T) {
  ensureDir();
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, file);
}

// Initialize seed data if empty
function initializeSeedData() {
  const existingInvoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
  if (existingInvoices.length === 0) {
    const seedInvoices: InvoiceRecord[] = [
      {
        id: 'inv-seed-01',
        invoiceNumber: 'INV-2026-0001',
        customerId: 'cust-tariq-miraj',
        customerName: 'Tariq Miraj',
        customerCompany: 'Al-Miraj Wood Crafts Chiniot',
        customerEmail: 'tariq@almiraj.pk',
        quotationId: 'quote-seed-01',
        projectId: 'PRJ-2026-0041',
        issueDate: '2026-11-01',
        dueDate: '2026-11-08',
        status: 'paid',
        lineItems: [
          {
            id: 'li-01',
            description: 'Custom Next.js 16 E-Commerce Catalog & Chinioti Wood Showcase (50% Milestone)',
            type: 'setup',
            quantity: 1,
            unitPricePKR: 175000,
            amountPKR: 175000,
            isPassThrough: false,
            serviceId: 'srv-web-dev'
          },
          {
            id: 'li-02',
            description: 'High-Speed Cloudflare Enterprise Hosting & Domain Setup',
            type: 'setup',
            quantity: 1,
            unitPricePKR: 25000,
            amountPKR: 25000,
            isPassThrough: false,
            serviceId: 'srv-hosting'
          }
        ],
        subtotalPKR: 200000,
        setupFeeTotalPKR: 200000,
        retainerTotalPKR: 0,
        passThroughTotalPKR: 0,
        taxPKR: 0,
        discountPKR: 0,
        totalAmountPKR: 200000,
        amountPaidPKR: 200000,
        balanceDuePKR: 0,
        paymentTerms: 'Milestone 50/50',
        bankDetails: DEFAULT_BANK_DETAILS,
        payments: [
          {
            paymentId: 'pay-seed-01',
            invoiceId: 'inv-seed-01',
            amountPKR: 200000,
            method: 'hbl_bank_transfer',
            transactionReference: 'HBL-FT-994821045',
            payerName: 'Al-Miraj Wood Crafts Ltd',
            paymentDate: '2026-11-02T14:30:00Z',
            verifiedBy: 'Waseem Abbas (Finance Director)',
            verifiedAt: '2026-11-02T15:00:00Z',
            notes: 'Verified via HBL Corporate Internet Banking Statement'
          }
        ],
        createdAt: '2026-11-01T10:00:00Z',
        updatedAt: '2026-11-02T15:00:00Z'
      },
      {
        id: 'inv-seed-02',
        invoiceNumber: 'INV-2026-0002',
        customerId: 'cust-tariq-miraj',
        customerName: 'Tariq Miraj',
        customerCompany: 'Al-Miraj Wood Crafts Chiniot',
        customerEmail: 'tariq@almiraj.pk',
        quotationId: 'quote-seed-01',
        projectId: 'PRJ-2026-0041',
        issueDate: '2026-11-05',
        dueDate: '2026-11-15',
        status: 'partially_paid',
        lineItems: [
          {
            id: 'li-03',
            description: 'Monthly Omnichannel Performance Marketing Retainer (Nov 2026)',
            type: 'retainer',
            quantity: 1,
            unitPricePKR: 85000,
            amountPKR: 85000,
            isPassThrough: false,
            serviceId: 'srv-marketing'
          },
          {
            id: 'li-04',
            description: 'Direct Meta (Facebook/Instagram) Ad Spend Pass-Through Budget',
            type: 'pass_through',
            quantity: 1,
            unitPricePKR: 60000,
            amountPKR: 60000,
            isPassThrough: true, // STRICT THIRD-PARTY PASS-THROUGH
            serviceId: 'srv-ad-passthrough'
          }
        ],
        subtotalPKR: 145000,
        setupFeeTotalPKR: 0,
        retainerTotalPKR: 85000,
        passThroughTotalPKR: 60000,
        taxPKR: 0,
        discountPKR: 0,
        totalAmountPKR: 145000,
        amountPaidPKR: 85000,
        balanceDuePKR: 60000,
        paymentTerms: 'Monthly Retainer',
        bankDetails: DEFAULT_BANK_DETAILS,
        payments: [
          {
            paymentId: 'pay-seed-02',
            invoiceId: 'inv-seed-02',
            amountPKR: 85000,
            method: 'raast_instant',
            transactionReference: 'RAAST-PK-20261106-9921',
            payerName: 'Tariq Miraj',
            paymentDate: '2026-11-06T11:20:00Z',
            verifiedBy: 'Waseem Abbas (Finance Director)',
            verifiedAt: '2026-11-06T11:45:00Z',
            notes: 'Agency retainer portion settled. Awaiting Ad Spend deposit.'
          }
        ],
        createdAt: '2026-11-05T09:00:00Z',
        updatedAt: '2026-11-06T11:45:00Z'
      }
    ];
    writeJSON(INVOICES_FILE, seedInvoices);

    const seedPayments = seedInvoices.flatMap(i => i.payments);
    writeJSON(PAYMENTS_FILE, seedPayments);

    const seedSubscriptions: RetainerSubscription[] = [
      {
        id: 'sub-seed-01',
        customerId: 'cust-tariq-miraj',
        customerName: 'Tariq Miraj',
        customerCompany: 'Al-Miraj Wood Crafts Chiniot',
        serviceId: 'srv-marketing',
        serviceName: 'Omnichannel Performance Marketing Retainer',
        monthlyFeePKR: 85000,
        passThroughBudgetPKR: 60000,
        billingFrequency: 'monthly',
        status: 'active',
        startDate: '2026-11-01',
        nextBillingDate: '2026-12-01',
        lastInvoiceId: 'inv-seed-02',
        autoGenerateInvoice: true,
        notes: 'Monthly billing for Chinioti furniture global client acquisition'
      }
    ];
    writeJSON(SUBSCRIPTIONS_FILE, seedSubscriptions);
  }
}

// Auto-seed on load
initializeSeedData();

export class BillingService {
  /**
   * Generates next sequential invoice number format INV-YYYY-XXXX
   */
  static getNextInvoiceNumber(): string {
    const invoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
    const year = new Date().getFullYear();
    const prefix = `INV-${year}-`;
    
    let maxSeq = 0;
    for (const inv of invoices) {
      if (inv.invoiceNumber && inv.invoiceNumber.startsWith(prefix)) {
        const seqStr = inv.invoiceNumber.replace(prefix, '');
        const seqNum = parseInt(seqStr, 10);
        if (!isNaN(seqNum) && seqNum > maxSeq) {
          maxSeq = seqNum;
        }
      }
    }
    const nextSeq = maxSeq + 1;
    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }

  /**
   * Retrieves all invoices (Admin)
   */
  static getAllInvoices(): InvoiceRecord[] {
    return readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
  }

  /**
   * Retrieves invoices for a specific customer (Data Isolation)
   */
  static getCustomerInvoices(customerId: string): InvoiceRecord[] {
    const invoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
    return invoices.filter(i => i.customerId === customerId);
  }

  /**
   * Retrieves single invoice by ID
   */
  static getInvoiceById(id: string): InvoiceRecord | null {
    const invoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
    return invoices.find(i => i.id === id || i.invoiceNumber === id) || null;
  }

  /**
   * Generates a new authoritative invoice
   */
  static createInvoice(data: {
    customerId: string;
    customerName: string;
    customerCompany: string;
    customerEmail: string;
    customerAddress?: string;
    quotationId?: string;
    projectId?: string;
    issueDate?: string;
    dueDate?: string;
    lineItems: InvoiceLineItem[];
    discountPKR?: number;
    taxPKR?: number;
    paymentTerms?: InvoiceRecord['paymentTerms'];
    internalNotes?: string;
  }): InvoiceRecord {
    const invoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
    
    let setupFeeTotal = 0;
    let retainerTotal = 0;
    let passThroughTotal = 0;
    let subtotal = 0;

    for (const item of data.lineItems) {
      const lineAmount = item.unitPricePKR * (item.quantity || 1);
      item.amountPKR = lineAmount;
      subtotal += lineAmount;

      if (item.isPassThrough || item.type === 'pass_through') {
        passThroughTotal += lineAmount;
      } else if (item.type === 'setup' || item.type === 'custom_dev') {
        setupFeeTotal += lineAmount;
      } else if (item.type === 'retainer') {
        retainerTotal += lineAmount;
      }
    }

    const discount = data.discountPKR || 0;
    const tax = data.taxPKR || 0;
    const totalAmount = subtotal - discount + tax;

    const issueDate = data.issueDate || new Date().toISOString().split('T')[0];
    const dueDate = data.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

    const newInvoice: InvoiceRecord = {
      id: `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      invoiceNumber: this.getNextInvoiceNumber(),
      customerId: data.customerId,
      customerName: data.customerName,
      customerCompany: data.customerCompany,
      customerEmail: data.customerEmail,
      customerAddress: data.customerAddress,
      quotationId: data.quotationId,
      projectId: data.projectId,
      issueDate,
      dueDate,
      status: 'issued',
      lineItems: data.lineItems,
      subtotalPKR: subtotal,
      setupFeeTotalPKR: setupFeeTotal,
      retainerTotalPKR: retainerTotal,
      passThroughTotalPKR: passThroughTotal,
      taxPKR: tax,
      discountPKR: discount,
      totalAmountPKR: totalAmount,
      amountPaidPKR: 0,
      balanceDuePKR: totalAmount,
      paymentTerms: data.paymentTerms || 'Due on Receipt',
      bankDetails: DEFAULT_BANK_DETAILS,
      payments: [],
      internalNotes: data.internalNotes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    invoices.unshift(newInvoice);
    writeJSON(INVOICES_FILE, invoices);
    return newInvoice;
  }

  /**
   * CRITICAL SECURITY VERIFICATION GATE:
   * Records a payment against an invoice.
   * Mandates non-empty transaction reference (UTR, Raast Ref, Bank deposit slip ID).
   * Strictly forbids marking as paid without proof.
   */
  static recordPayment(params: {
    invoiceId: string;
    amountPKR: number;
    method: PaymentMethod;
    transactionReference: string;
    payerName: string;
    verifiedBy: string;
    proofDocumentUrl?: string;
    notes?: string;
  }): { success: boolean; invoice?: InvoiceRecord; payment?: PaymentTransactionRecord; error?: string } {
    // 1. Mandatory verification check
    if (!params.transactionReference || params.transactionReference.trim().length === 0) {
      return {
        success: false,
        error: 'CRITICAL SECURITY GATE: A verified transaction reference ID (Bank UTR / Raast Ref) is required. Invoices cannot be settled without verifiable proof.'
      };
    }

    if (!params.amountPKR || params.amountPKR <= 0) {
      return { success: false, error: 'Payment amount must be greater than zero.' };
    }

    const invoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
    const invIndex = invoices.findIndex(i => i.id === params.invoiceId || i.invoiceNumber === params.invoiceId);
    if (invIndex === -1) {
      return { success: false, error: 'Invoice not found.' };
    }

    const payments = readJSON<PaymentTransactionRecord[]>(PAYMENTS_FILE, []);

    // 2. Duplicate reference protection (Idempotency)
    const isDuplicate = payments.some(p => 
      p.transactionReference.toLowerCase() === params.transactionReference.trim().toLowerCase()
    );
    if (isDuplicate) {
      return {
        success: false,
        error: `Duplicate transaction reference "${params.transactionReference}". This payment has already been credited.`
      };
    }

    const targetInvoice = invoices[invIndex];

    const paymentRecord: PaymentTransactionRecord = {
      paymentId: `pay-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      invoiceId: targetInvoice.id,
      amountPKR: params.amountPKR,
      method: params.method,
      transactionReference: params.transactionReference.trim(),
      payerName: params.payerName || targetInvoice.customerName,
      paymentDate: new Date().toISOString(),
      verifiedBy: params.verifiedBy || 'WATECH Finance Authority',
      verifiedAt: new Date().toISOString(),
      proofDocumentUrl: params.proofDocumentUrl,
      notes: params.notes
    };

    targetInvoice.payments.push(paymentRecord);
    targetInvoice.amountPaidPKR += params.amountPKR;
    targetInvoice.balanceDuePKR = Math.max(0, targetInvoice.totalAmountPKR - targetInvoice.amountPaidPKR);

    if (targetInvoice.balanceDuePKR === 0) {
      targetInvoice.status = 'paid';
    } else {
      targetInvoice.status = 'partially_paid';
    }
    targetInvoice.updatedAt = new Date().toISOString();

    invoices[invIndex] = targetInvoice;
    payments.push(paymentRecord);

    writeJSON(INVOICES_FILE, invoices);
    writeJSON(PAYMENTS_FILE, payments);

    return {
      success: true,
      invoice: targetInvoice,
      payment: paymentRecord
    };
  }

  /**
   * Subscriptions & Retainer Management
   */
  static getAllSubscriptions(): RetainerSubscription[] {
    return readJSON<RetainerSubscription[]>(SUBSCRIPTIONS_FILE, []);
  }

  static createSubscription(sub: Omit<RetainerSubscription, 'id'>): RetainerSubscription {
    const subs = readJSON<RetainerSubscription[]>(SUBSCRIPTIONS_FILE, []);
    const newSub: RetainerSubscription = {
      ...sub,
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
    };
    subs.push(newSub);
    writeJSON(SUBSCRIPTIONS_FILE, subs);
    return newSub;
  }

  /**
   * Processes recurring retainers that are due for billing
   */
  static processDueRetainers(): InvoiceRecord[] {
    const subs = readJSON<RetainerSubscription[]>(SUBSCRIPTIONS_FILE, []);
    const generatedInvoices: InvoiceRecord[] = [];
    const today = new Date().toISOString().split('T')[0];

    for (const sub of subs) {
      if (sub.status === 'active' && sub.autoGenerateInvoice && sub.nextBillingDate <= today) {
        const lineItems: InvoiceLineItem[] = [
          {
            id: `li-ret-${Date.now()}`,
            description: `${sub.serviceName} (${sub.billingFrequency.toUpperCase()} Retainer)`,
            type: 'retainer',
            quantity: 1,
            unitPricePKR: sub.monthlyFeePKR,
            amountPKR: sub.monthlyFeePKR,
            isPassThrough: false,
            serviceId: sub.serviceId
          }
        ];

        if (sub.passThroughBudgetPKR > 0) {
          lineItems.push({
            id: `li-pt-${Date.now()}`,
            description: `Direct Advertising & Meta Media Pass-Through Budget`,
            type: 'pass_through',
            quantity: 1,
            unitPricePKR: sub.passThroughBudgetPKR,
            amountPKR: sub.passThroughBudgetPKR,
            isPassThrough: true,
            serviceId: 'srv-ad-passthrough'
          });
        }

        const inv = this.createInvoice({
          customerId: sub.customerId,
          customerName: sub.customerName,
          customerCompany: sub.customerCompany,
          customerEmail: 'billing@client.com',
          lineItems,
          paymentTerms: 'Monthly Retainer',
          internalNotes: `Auto-generated retainer subscription from ${sub.id}`
        });

        // Advance next billing date by 1 month
        const nextDate = new Date(sub.nextBillingDate);
        nextDate.setMonth(nextDate.getMonth() + 1);
        sub.nextBillingDate = nextDate.toISOString().split('T')[0];
        sub.lastInvoiceId = inv.id;

        generatedInvoices.push(inv);
      }
    }

    if (generatedInvoices.length > 0) {
      writeJSON(SUBSCRIPTIONS_FILE, subs);
    }

    return generatedInvoices;
  }

  /**
   * Financial Reconciliation Ledger
   * Strict separation of Agency Revenue vs 3rd Party Media Pass-Through
   */
  static getFinancialReconciliation(): FinancialReconciliationReport {
    const invoices = readJSON<InvoiceRecord[]>(INVOICES_FILE, []);
    const subs = readJSON<RetainerSubscription[]>(SUBSCRIPTIONS_FILE, []);

    let totalInvoiced = 0;
    let totalCollected = 0;
    let totalAgencyRevenue = 0;
    let totalPassThroughCollected = 0;
    let totalOutstanding = 0;
    let totalOverdue = 0;
    let totalCancelled = 0;

    const counts = {
      total: invoices.length,
      draft: 0,
      issued: 0,
      partially_paid: 0,
      paid: 0,
      overdue: 0,
      cancelled: 0
    };

    const todayStr = new Date().toISOString().split('T')[0];

    for (const inv of invoices) {
      if (inv.status === 'cancelled') {
        counts.cancelled++;
        totalCancelled += inv.totalAmountPKR;
        continue;
      }

      totalInvoiced += inv.totalAmountPKR;
      totalCollected += inv.amountPaidPKR;
      totalOutstanding += inv.balanceDuePKR;

      // Check if overdue
      if (inv.balanceDuePKR > 0 && inv.dueDate < todayStr) {
        counts.overdue++;
        totalOverdue += inv.balanceDuePKR;
      } else {
        counts[inv.status]++;
      }

      // Breakdown collected revenue: agency vs pass-through
      const passThroughRatio = inv.totalAmountPKR > 0 ? (inv.passThroughTotalPKR / inv.totalAmountPKR) : 0;
      const passThroughPortionCollected = inv.amountPaidPKR * passThroughRatio;
      const agencyPortionCollected = inv.amountPaidPKR - passThroughPortionCollected;

      totalPassThroughCollected += passThroughPortionCollected;
      totalAgencyRevenue += agencyPortionCollected;
    }

    // Calculate MRR
    const activeSubs = subs.filter(s => s.status === 'active');
    const mrr = activeSubs.reduce((acc, curr) => acc + curr.monthlyFeePKR, 0);

    return {
      timestamp: new Date().toISOString(),
      totalInvoicedPKR: Math.round(totalInvoiced),
      totalCollectedPKR: Math.round(totalCollected),
      totalAgencyRevenuePKR: Math.round(totalAgencyRevenue),
      totalPassThroughCollectedPKR: Math.round(totalPassThroughCollected),
      totalOutstandingPKR: Math.round(totalOutstanding),
      totalOverduePKR: Math.round(totalOverdue),
      totalCancelledPKR: Math.round(totalCancelled),
      invoicesCount: counts,
      activeSubscriptionsCount: activeSubs.length,
      monthlyRecurringRevenuePKR: mrr
    };
  }
}
