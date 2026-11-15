/**
 * WATECH SOLUTIONS - SECURE CUSTOMER PORTAL & CLIENT WORKSPACE DOMAIN MODEL
 * Strictly typed definitions for customer accounts, authenticated sessions,
 * quotation review & acceptance, project workspace, secure documents, and communication.
 */

export interface CustomerAccount {
  id: string; // e.g. "cust-102938"
  contactId?: string; // Links to CrmContact if present
  name: string;
  email: string;
  phone: string;
  companyName: string;
  hashedPassword?: string;
  salt?: string;
  isEmailVerified: boolean;
  status: "active" | "invited" | "suspended";
  avatarUrl?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface CustomerSession {
  token: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  companyName: string;
  expiresAt: string; // ISO Date string
  createdAt: string;
}

export interface CustomerPortalQuotation {
  id: string; // e.g. "QUO-2026-089"
  customerId: string;
  companyName: string;
  title: string;
  serviceCategoryLabel: string;
  version: number;
  setupFeePKR: number;
  monthlyRetainerPKR: number;
  passThroughMediaPKR: number;
  totalAgreedValuePKR: number;
  deliverables: string[];
  explicitExclusions: string[];
  paymentMilestones: {
    percentage: number;
    amountPKR: number;
    description: string;
  }[];
  status: "pending_review" | "accepted" | "revision_requested";
  acceptedAt?: string;
  acceptedBy?: string;
  revisionNotes?: string;
  createdAt: string;
  validUntil: string;
}

export interface CustomerPortalDocument {
  id: string; // e.g. "doc-901"
  customerId: string;
  projectId?: string;
  title: string;
  category: "brand_assets" | "contracts" | "invoices" | "deliverables" | "reports";
  fileName: string;
  fileSizeBytes: number;
  fileType: string;
  fileUrl: string;
  uploadedBy: "customer" | "watech_admin";
  uploadedAt: string;
  isVerified: boolean;
}

export interface CustomerDashboardOverview {
  customer: Omit<CustomerAccount, "hashedPassword" | "salt">;
  activeProjectsCount: number;
  pendingQuotationsCount: number;
  outstandingInvoicesCount: number;
  outstandingBalancePKR: number;
  upcomingMilestones: Array<{
    projectId: string;
    projectNumber: string;
    milestoneTitle: string;
    dueDate: string;
    amountPKR: number;
    isCompleted: boolean;
    paymentStatus: string;
  }>;
  pendingAssetRequestsCount: number;
  recentActivities: Array<{
    id: string;
    title: string;
    description: string;
    timestamp: string;
    category: "project" | "quotation" | "billing" | "support";
  }>;
}
