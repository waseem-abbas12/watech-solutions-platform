/**
 * WATECH SOLUTIONS - CLIENT ONBOARDING & PROJECT DELIVERY DOMAIN MODEL
 * Strictly typed definitions for Projects, Milestones, Tasks, Asset Requests,
 * Change Requests, and Client Delivery Tracking.
 */

export type ProjectStatus =
  | "pending"
  | "planning"
  | "in_progress"
  | "review"
  | "revision"
  | "completed"
  | "archived";

export type ProjectPriority = "low" | "medium" | "high" | "urgent";

export type TaskStatus = "todo" | "in_progress" | "blocked" | "completed";

export type MilestonePaymentStatus = "pending" | "invoiced" | "paid" | "overdue";

export type AssetRequestStatus = "pending_client" | "submitted" | "approved" | "rejected";

export type ChangeRequestStatus = "draft" | "pending_approval" | "approved" | "rejected";

export type ServiceTypeCategory =
  | "performance_marketing"
  | "web_platform"
  | "crm_automation"
  | "brand_identity"
  | "content_production"
  | "custom_software"
  | "digital_services";

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  deliverablesSummary: string[];
  amountPKR: number;
  percentage?: number;
  dueDate: string; // ISO Date
  completedAt?: string;
  isCompleted: boolean;
  paymentStatus: MilestonePaymentStatus;
  paymentReference?: string;
  paymentReceivedAt?: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  milestoneId?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: ProjectPriority;
  assignedTo: string;
  assignedRole: string; // e.g. "Growth Strategist", "Lead Developer", "Creative Director"
  dueDate: string;
  completedAt?: string;
  isClientVisible: boolean;
  internalComments: {
    id: string;
    author: string;
    comment: string;
    createdAt: string;
  }[];
}

export interface ClientAssetRequest {
  id: string;
  projectId: string;
  category: "logo_branding" | "domain_dns" | "ad_account_access" | "product_media" | "business_docs";
  title: string;
  instructions: string;
  securityNotice: string; // Security instruction for credential sharing (e.g. Meta Partner ID invite)
  status: AssetRequestStatus;
  submittedAssetUrl?: string;
  submittedNotes?: string;
  submittedAt?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface ScopeChangeRequest {
  id: string;
  projectId: string;
  changeNumber: string; // e.g. "CR-2026-001"
  originalScopeDescription: string;
  requestedChangeDescription: string;
  justification: string;
  costImpactPKR: number; // Additional cost
  timelineImpactDays: number; // Additional days
  status: ChangeRequestStatus;
  requestedBy: string; // Client or WATECH Team
  reviewedBy?: string;
  reviewedAt?: string;
  clientSignedAt?: string;
  createdAt: string;
}

export interface ProjectRecord {
  id: string;
  projectNumber: string; // e.g. "PRJ-2026-089"
  dealId?: string;
  offerId?: string;
  clientName: string;
  companyName: string;
  clientPhone: string;
  clientEmail?: string;
  serviceCategory: ServiceTypeCategory;
  serviceCategoryLabel: string;
  title: string;
  scopeSummary: string;
  deliverables: string[];
  explicitExclusions: string[];
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  targetLaunchDate: string;
  completedAt?: string;
  progressPercentage: number; // 0 - 100
  totalAgreedValuePKR: number;
  monthlyRetainerPKR: number;
  totalPaidPKR?: number;
  assignedLead: string; // e.g. "Waseem Abbas"
  teamMembers: {
    name: string;
    role: string;
  }[];
  milestones: ProjectMilestone[];
  tasks: ProjectTask[];
  assetRequests: ClientAssetRequest[];
  changeRequests: ScopeChangeRequest[];
  clientUpdatesLog: {
    id: string;
    headline: string;
    message: string;
    publishedAt: string;
    author: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicClientProjectView {
  projectNumber: string;
  companyName: string;
  title: string;
  serviceCategoryLabel: string;
  status: ProjectStatus;
  statusLabel: string;
  progressPercentage: number;
  targetLaunchDate: string;
  milestones: {
    title: string;
    isCompleted: boolean;
    dueDate: string;
  }[];
  pendingAssetRequests: {
    id: string;
    title: string;
    instructions: string;
    status: AssetRequestStatus;
  }[];
  recentUpdates: {
    headline: string;
    message: string;
    publishedAt: string;
  }[];
}
