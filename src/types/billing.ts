/**
 * WATECH Phase 08 — Prompt 02: Billing, Invoicing & Payment Management
 * Domain Types
 */

export type LineItemType = 'setup' | 'retainer' | 'pass_through' | 'custom_dev';

export interface InvoiceLineItem {
  id: string;
  description: string;
  type: LineItemType;
  quantity: number;
  unitPricePKR: number;
  amountPKR: number;
  isPassThrough?: boolean; // True for ad spend, hosting, meta fees (Strictly non-agency-revenue)
  serviceId?: string;
}

export type InvoiceStatus = 'draft' | 'issued' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';

export type PaymentMethod = 'hbl_bank_transfer' | 'raast_instant' | 'meezan_bank' | 'standard_chartered' | 'international_wire' | 'sandbox_gateway';

export interface PaymentTransactionRecord {
  paymentId: string;
  invoiceId: string;
  amountPKR: number;
  method: PaymentMethod;
  transactionReference: string; // Mandated: Bank UTR, Raast Ref, or wire confirmation
  payerName: string;
  paymentDate: string;
  verifiedBy: string; // Admin staff member or automated gateway
  verifiedAt: string;
  proofDocumentUrl?: string;
  notes?: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string; // Format: INV-YYYY-XXXX
  customerId: string;
  customerName: string;
  customerCompany: string;
  customerEmail: string;
  customerAddress?: string;
  quotationId?: string;
  projectId?: string;
  
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  
  lineItems: InvoiceLineItem[];
  
  subtotalPKR: number;
  setupFeeTotalPKR: number;
  retainerTotalPKR: number;
  passThroughTotalPKR: number; // 3rd party ad budget / infrastructure
  taxPKR: number;
  discountPKR: number;
  totalAmountPKR: number;
  
  amountPaidPKR: number;
  balanceDuePKR: number;
  
  paymentTerms: 'Due on Receipt' | 'Net 7' | 'Net 15' | 'Milestone 50/50' | 'Monthly Retainer';
  bankDetails: {
    bankName: string;
    accountTitle: string;
    iban: string;
    raastId: string;
    branchCode: string;
    swiftCode?: string;
  };
  payments: PaymentTransactionRecord[];
  
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RetainerSubscription {
  id: string;
  customerId: string;
  customerName: string;
  customerCompany: string;
  serviceId: string;
  serviceName: string;
  monthlyFeePKR: number;
  passThroughBudgetPKR: number;
  billingFrequency: 'monthly' | 'quarterly' | 'annual';
  status: 'active' | 'paused' | 'cancelled';
  startDate: string;
  nextBillingDate: string;
  lastInvoiceId?: string;
  autoGenerateInvoice: boolean;
  notes?: string;
}

export interface FinancialReconciliationReport {
  timestamp: string;
  totalInvoicedPKR: number;
  totalCollectedPKR: number;
  totalAgencyRevenuePKR: number; // Collected excluding pass-through ad spend
  totalPassThroughCollectedPKR: number; // 3rd party media spend collected
  totalOutstandingPKR: number;
  totalOverduePKR: number;
  totalCancelledPKR: number;
  invoicesCount: {
    total: number;
    draft: number;
    issued: number;
    partially_paid: number;
    paid: number;
    overdue: number;
    cancelled: number;
  };
  activeSubscriptionsCount: number;
  monthlyRecurringRevenuePKR: number; // MRR from active retainers
}
