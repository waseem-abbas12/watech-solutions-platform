/**
 * WATECH SOLUTIONS - UNIFIED CRM & REVENUE PIPELINE DOMAIN MODEL
 * Strictly typed definitions for Contacts, Companies, Deals/Pipelines,
 * Activities, Lead Scoring, and Duplicate Management.
 */

export type CrmStage =
  | "new_lead"
  | "contacted"
  | "qualified"
  | "discovery"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export type CrmPriority = "low" | "medium" | "high" | "urgent";

export type CrmSource =
  | "offer_builder"
  | "website_inquiry"
  | "website_offer_builder"
  | "whatsapp_direct"
  | "manual_admin"
  | "referral"
  | "meta_ads"
  | "google_ads"
  | "external_integration";

export type IndustryCategory =
  | "real_estate"
  | "furniture"
  | "events"
  | "tech_software"
  | "digital_tech"
  | "ecommerce"
  | "healthcare"
  | "education"
  | "general_business";

export type ActivityType =
  | "call"
  | "email"
  | "meeting"
  | "note"
  | "task"
  | "stage_change"
  | "proposal"
  | "system";

export interface CompanyProfile {
  id: string;
  name: string;
  industry: IndustryCategory;
  industryLabel: string;
  city: string;
  country: string;
  timezone: string;
  websiteUrl?: string;
  ntnTaxNumber?: string;
  annualRevenueEstimated?: string;
  employeeCountRange?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CrmContact {
  id: string;
  companyId?: string;
  companyName?: string;
  fullName: string;
  roleOrTitle?: string;
  phone: string; // E.164 standardized (+92...)
  whatsappNumber: string;
  email?: string;
  city: string;
  country: string;
  timezone: string;
  source: CrmSource;
  sourceLabel: string;
  sourceReferenceId?: string;
  tags: string[];
  consent: {
    whatsappAgreed: boolean;
    phoneCallAgreed: boolean;
    emailAgreed: boolean;
    consentTimestamp: string;
  };
  ownerAgentName: string;
  internalNotes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CrmNextAction {
  id: string;
  taskDescription: string;
  dueDate: string; // ISO date
  isCompleted: boolean;
  assignedTo: string;
  completedAt?: string;
}

export interface LeadScoreBreakdown {
  budgetScore: number;       // 0-30: based on marketing budget or offer value
  verifiedContactScore: number; // 0-25: valid E.164 phone + verified email
  fitScore: number;          // 0-25: matches high-fit sectors (real estate, furniture, tech)
  engagementScore: number;   // 0-20: multiple touches or offer builder customization
  totalScore: number;        // 0-100 sum
}

export interface CrmDeal {
  id: string;
  dealNumber: string; // e.g. "DEAL-2026-0042"
  title: string;
  contactId: string;
  contactName: string;
  companyName: string;
  phone: string;
  email?: string;
  city: string;
  stage: CrmStage;
  stageLabel: string;
  priority: CrmPriority;
  source: CrmSource;
  sourceReferenceId?: string;
  industry: IndustryCategory;
  dealValueOneTime: number; // PKR
  dealValueMonthlyRetainer: number; // PKR/mo
  estimatedTotalValue: number; // 6-month projected lifetime value
  currency: string;
  leadScore: number; // 0 - 100
  leadScoreBreakdown: LeadScoreBreakdown;
  expectedCloseDate: string; // ISO date string
  assignedOwner: string;
  lostReason?: string;
  nextAction?: CrmNextAction;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CrmActivity {
  id: string;
  dealId?: string;
  contactId: string;
  type: ActivityType;
  title: string;
  description: string;
  performerName: string;
  timestamp: string;
  dueDate?: string;
  isCompleted?: boolean;
  reminderSent?: boolean;
}

export interface DuplicateMatchResult {
  hasDuplicate: boolean;
  confidenceScore: number; // 0 - 100%
  matchedFields: ("phone" | "email" | "businessName")[];
  existingContact?: CrmContact;
  incomingSummary: string;
}

export interface CrmPipelineSummary {
  totalLeads: number;
  stageCounts: Record<CrmStage, number>;
  stageValues: Record<CrmStage, { oneTime: number; monthly: number; total: number }>;
  totalPipelineValue: number;
  wonPipelineValue: number;
  overdueTasksCount: number;
}
