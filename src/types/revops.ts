/**
 * WATECH SOLUTIONS - REVENUE OPERATIONS & BUSINESS INTELLIGENCE DOMAIN MODEL
 * CFO-level financial definitions, cash flow realization, recurring retainers (MRR/ARR),
 * third-party pass-through ad spend accounting, sector cohorts, and client LTV metrics.
 */

export type RevenuePeriod = "month" | "quarter" | "year" | "all";

export interface FinancialSummary {
  grossContractValuePKR: number;       // Total commercial contracts signed
  netAgencyRevenuePKR: number;         // Gross contract value minus third-party pass-through ad budgets
  passThroughMediaBudgetPKR: number;   // Pure third-party ad spend (Meta/Google credits) - NEVER counted as agency revenue
  realizedCashPKR: number;             // Realized cash collected via verified transaction IDs
  outstandingARPKR: number;            // Invoiced accounts receivable awaiting client bank transfer
  unbilledBacklogPKR: number;          // Future deliverables contracted but not yet invoiced
  mrrPKR: number;                      // Monthly Recurring Retainer revenue run-rate
  arrPKR: number;                      // Annualized Recurring Revenue (MRR * 12)
  totalDealsCount: number;             // Number of won client deals/projects
  averageDealValuePKR: number;         // Average contract size
  cashRealizationRate: number;         // (Realized Cash / Gross Contract Value) * 100
}

export interface SectorRevenueBreakdown {
  sector: "real_estate" | "furniture" | "events" | "digital_tech";
  label: string;
  revenuePKR: number;
  dealCount: number;
  percentage: number;
  colorHex: string;
}

export interface CashFlowTransaction {
  id: string;
  date: string;
  projectNumber: string;
  clientName: string;
  companyName: string;
  milestoneTitle: string;
  amountPKR: number;
  status: "realized" | "invoiced" | "scheduled";
  paymentReference?: string;
  method: string;
}

export interface ClientLTVRecord {
  clientId: string;
  clientName: string;
  companyName: string;
  category: string;
  totalContractedPKR: number;
  realizedPaidPKR: number;
  monthlyRetainerPKR: number;
  activeProjectsCount: number;
  tier: "VIP Enterprise (1M+)" | "Growth Partner (500k-1M)" | "Standard (Under 500k)";
  status: "active" | "completed";
}

export interface RevenueForecastPeriod {
  periodLabel: string;
  projectedRevenuePKR: number;
  realizedRevenuePKR: number;
  pipelineProbabilityWeightedPKR: number;
}
