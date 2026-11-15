/**
 * WATECH Phase 09 — Prompt 01: Multi-Tenant Architecture & Organization Management
 * Domain Types & Interfaces
 */

export type OrganizationRole = 'owner' | 'admin' | 'manager' | 'staff' | 'readonly';

export type OrganizationStatus = 'active' | 'trial' | 'past_due' | 'suspended' | 'deactivated';

export interface OrganizationSettings {
  defaultCurrency: 'PKR' | 'USD' | 'AED' | 'GBP';
  timezone: string;
  dateFormat: string;
  supportEmail?: string;
  billingEmail?: string;
  customBranding?: {
    logoUrl?: string;
    primaryColorHex?: string;
    companyDisplayName?: string;
  };
  featuresEnabled: string[];
}

export interface Organization {
  id: string; // e.g. "org-watech-primary", "org-almiraj-wood"
  name: string;
  slug: string;
  ownerUserId: string;
  status: OrganizationStatus;
  planId: string; // e.g. "plan-growth", "plan-enterprise"
  subscriptionId?: string;
  industry: 'real_estate' | 'furniture' | 'events' | 'digital_agency' | 'general';
  settings: OrganizationSettings;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMember {
  id: string; // e.g. "mem-9842"
  organizationId: string;
  userId: string;
  userEmail: string;
  userName: string;
  role: OrganizationRole;
  status: 'active' | 'invited' | 'suspended';
  joinedAt: string;
  invitedBy?: string;
}

export interface OrganizationInvitation {
  id: string;
  organizationId: string;
  organizationName: string;
  email: string;
  role: OrganizationRole;
  token: string; // e.g. "wti_4829fa..."
  expiresAt: string;
  status: 'pending' | 'accepted' | 'rejected' | 'revoked';
  invitedByUserId: string;
  invitedByName: string;
  createdAt: string;
}

export interface TenantContext {
  organizationId: string;
  organizationName: string;
  organizationSlug: string;
  role: OrganizationRole;
  userId: string;
  userEmail: string;
  permissions: {
    canManageOrganization: boolean;
    canInviteMembers: boolean;
    canManageBilling: boolean;
    canManageProjects: boolean;
    canManageCrm: boolean;
    canViewAnalytics: boolean;
  };
}

export interface TenantScopedRecord {
  organizationId?: string; // Default fallback to "org-watech-primary"
}
