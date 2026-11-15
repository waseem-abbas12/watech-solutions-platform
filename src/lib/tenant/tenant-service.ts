/**
 * WATECH Multi-Tenant SaaS Engine
 * Core Service Layer & Tenant Isolation Authority
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  Organization,
  OrganizationMember,
  OrganizationInvitation,
  OrganizationRole,
  OrganizationSettings,
  TenantContext,
  TenantScopedRecord
} from '@/types/tenant';

const DATA_DIR = path.join(process.cwd(), 'data', 'tenant');
const ORGS_FILE = path.join(DATA_DIR, 'organizations.json');
const MEMBERS_FILE = path.join(DATA_DIR, 'members.json');
const INVITATIONS_FILE = path.join(DATA_DIR, 'invitations.json');

export const WATECH_PRIMARY_ORG_ID = 'org-watech-primary';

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

// Initialize seed multi-tenant organizations
function initializeSeedData() {
  const existingOrgs = readJSON<Organization[]>(ORGS_FILE, []);
  if (existingOrgs.length === 0) {
    const now = new Date().toISOString();
    const seedOrgs: Organization[] = [
      {
        id: WATECH_PRIMARY_ORG_ID,
        name: 'WATECH Solutions SMC-Pvt Ltd',
        slug: 'watech-hq',
        ownerUserId: 'admin-waseem',
        status: 'active',
        planId: 'plan-enterprise',
        industry: 'digital_agency',
        settings: {
          defaultCurrency: 'PKR',
          timezone: 'Asia/Karachi',
          dateFormat: 'DD/MM/YYYY',
          supportEmail: 'support@watech.pk',
          billingEmail: 'billing@watech.pk',
          featuresEnabled: ['crm', 'projects', 'billing', 'offer_builder', 'support', 'integrations']
        },
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: now
      },
      {
        id: 'org-almiraj-wood',
        name: 'Al-Miraj Wood Crafts Chiniot',
        slug: 'almiraj-furniture',
        ownerUserId: 'cust-tariq-miraj',
        status: 'active',
        planId: 'plan-growth',
        industry: 'furniture',
        settings: {
          defaultCurrency: 'PKR',
          timezone: 'Asia/Karachi',
          dateFormat: 'DD/MM/YYYY',
          supportEmail: 'info@almiraj.pk',
          billingEmail: 'accounts@almiraj.pk',
          featuresEnabled: ['crm', 'projects', 'billing', 'support']
        },
        createdAt: '2026-10-15T00:00:00Z',
        updatedAt: now
      },
      {
        id: 'org-urban-living',
        name: 'Urban Living Real Estate',
        slug: 'urban-living-pk',
        ownerUserId: 'cust-kamran-urban',
        status: 'active',
        planId: 'plan-growth',
        industry: 'real_estate',
        settings: {
          defaultCurrency: 'PKR',
          timezone: 'Asia/Karachi',
          dateFormat: 'DD/MM/YYYY',
          supportEmail: 'contact@urbanliving.pk',
          billingEmail: 'finance@urbanliving.pk',
          featuresEnabled: ['crm', 'projects', 'billing']
        },
        createdAt: '2026-11-01T00:00:00Z',
        updatedAt: now
      }
    ];
    writeJSON(ORGS_FILE, seedOrgs);

    const seedMembers: OrganizationMember[] = [
      // WATECH Members
      {
        id: 'mem-watech-01',
        organizationId: WATECH_PRIMARY_ORG_ID,
        userId: 'admin-waseem',
        userEmail: 'waseem@watech.pk',
        userName: 'Waseem Abbas',
        role: 'owner',
        status: 'active',
        joinedAt: '2026-01-01T00:00:00Z'
      },
      {
        id: 'mem-watech-02',
        organizationId: WATECH_PRIMARY_ORG_ID,
        userId: 'staff-hamza',
        userEmail: 'hamza@watech.pk',
        userName: 'Hamza Farooq',
        role: 'manager',
        status: 'active',
        joinedAt: '2026-02-01T00:00:00Z',
        invitedBy: 'admin-waseem'
      },
      // Al-Miraj Members
      {
        id: 'mem-almiraj-01',
        organizationId: 'org-almiraj-wood',
        userId: 'cust-tariq-miraj',
        userEmail: 'tariq@almiraj.pk',
        userName: 'Tariq Miraj',
        role: 'owner',
        status: 'active',
        joinedAt: '2026-10-15T00:00:00Z'
      },
      // Urban Living Members
      {
        id: 'mem-urban-01',
        organizationId: 'org-urban-living',
        userId: 'cust-kamran-urban',
        userEmail: 'kamran@urbanliving.pk',
        userName: 'Kamran Shah',
        role: 'owner',
        status: 'active',
        joinedAt: '2026-11-01T00:00:00Z'
      }
    ];
    writeJSON(MEMBERS_FILE, seedMembers);
  }
}

initializeSeedData();

export class TenantService {
  /**
   * Creates a new organization and assigns the creator as Owner
   */
  static createOrganization(params: {
    name: string;
    slug?: string;
    ownerUserId: string;
    ownerEmail: string;
    ownerName: string;
    industry?: Organization['industry'];
    planId?: string;
    currency?: OrganizationSettings['defaultCurrency'];
  }): { success: boolean; organization?: Organization; member?: OrganizationMember; error?: string } {
    const orgs = readJSON<Organization[]>(ORGS_FILE, []);
    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);

    const rawSlug = params.slug || params.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cleanSlug = rawSlug || `org-${Date.now()}`;

    // Verify slug uniqueness
    if (orgs.some(o => o.slug === cleanSlug)) {
      return { success: false, error: `Organization slug "${cleanSlug}" is already taken.` };
    }

    const orgId = `org-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const newOrg: Organization = {
      id: orgId,
      name: params.name.trim(),
      slug: cleanSlug,
      ownerUserId: params.ownerUserId,
      status: 'active',
      planId: params.planId || 'plan-starter',
      industry: params.industry || 'general',
      settings: {
        defaultCurrency: params.currency || 'PKR',
        timezone: 'Asia/Karachi',
        dateFormat: 'DD/MM/YYYY',
        featuresEnabled: ['crm', 'projects', 'billing']
      },
      createdAt: now,
      updatedAt: now
    };

    const ownerMember: OrganizationMember = {
      id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      organizationId: orgId,
      userId: params.ownerUserId,
      userEmail: params.ownerEmail,
      userName: params.ownerName,
      role: 'owner',
      status: 'active',
      joinedAt: now
    };

    orgs.push(newOrg);
    members.push(ownerMember);

    writeJSON(ORGS_FILE, orgs);
    writeJSON(MEMBERS_FILE, members);

    return {
      success: true,
      organization: newOrg,
      member: ownerMember
    };
  }

  /**
   * Retrieves an organization by ID
   */
  static getOrganizationById(id: string): Organization | null {
    const orgs = readJSON<Organization[]>(ORGS_FILE, []);
    return orgs.find(o => o.id === id || o.slug === id) || null;
  }

  /**
   * Retrieves all organizations that a user belongs to
   */
  static getUserOrganizations(userId: string): { organization: Organization; membership: OrganizationMember }[] {
    const orgs = readJSON<Organization[]>(ORGS_FILE, []);
    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);

    const userMemberships = members.filter(m => m.userId === userId && m.status === 'active');
    const results: { organization: Organization; membership: OrganizationMember }[] = [];

    for (const mem of userMemberships) {
      const org = orgs.find(o => o.id === mem.organizationId);
      if (org && org.status !== 'deactivated') {
        results.push({ organization: org, membership: mem });
      }
    }

    return results;
  }

  /**
   * Resolves and verifies tenant context for an authorized request.
   * NEVER TRUSTS FRONTEND INPUT: Must verify user is an active member of target organization.
   */
  static resolveTenantContext(userId: string, requestedOrgId?: string): TenantContext | null {
    const userOrgs = this.getUserOrganizations(userId);
    if (userOrgs.length === 0) return null;

    let target = userOrgs[0];
    if (requestedOrgId) {
      const matched = userOrgs.find(o => o.organization.id === requestedOrgId || o.organization.slug === requestedOrgId);
      if (!matched) {
        // Requested org does not belong to user - STRICT FORBIDDEN
        return null;
      }
      target = matched;
    }

    const { organization, membership } = target;
    const role = membership.role;

    return {
      organizationId: organization.id,
      organizationName: organization.name,
      organizationSlug: organization.slug,
      role,
      userId: membership.userId,
      userEmail: membership.userEmail,
      permissions: {
        canManageOrganization: role === 'owner' || role === 'admin',
        canInviteMembers: role === 'owner' || role === 'admin',
        canManageBilling: role === 'owner' || role === 'admin' || role === 'manager',
        canManageProjects: role !== 'readonly',
        canManageCrm: role !== 'readonly',
        canViewAnalytics: true
      }
    };
  }

  /**
   * Retrieves members of an organization
   */
  static getOrganizationMembers(organizationId: string): OrganizationMember[] {
    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);
    return members.filter(m => m.organizationId === organizationId);
  }

  /**
   * Issues a secure, single-use expiring invitation
   */
  static createInvitation(params: {
    organizationId: string;
    email: string;
    role: OrganizationRole;
    invitedByUserId: string;
    invitedByName: string;
    expiresInHours?: number;
  }): { success: boolean; invitation?: OrganizationInvitation; error?: string } {
    const org = this.getOrganizationById(params.organizationId);
    if (!org) return { success: false, error: 'Organization not found.' };

    const members = this.getOrganizationMembers(params.organizationId);
    // Check if inviter has permission
    const inviter = members.find(m => m.userId === params.invitedByUserId);
    if (!inviter || (inviter.role !== 'owner' && inviter.role !== 'admin')) {
      return { success: false, error: 'Only organization Owners and Admins can invite team members.' };
    }

    // Check if user is already a member
    if (members.some(m => m.userEmail.toLowerCase() === params.email.toLowerCase() && m.status === 'active')) {
      return { success: false, error: 'User is already an active member of this organization.' };
    }

    const invitations = readJSON<OrganizationInvitation[]>(INVITATIONS_FILE, []);
    const token = `wti_${crypto.randomBytes(24).toString('hex')}`;
    const hours = params.expiresInHours || 168; // Default 7 days
    const expiresAt = new Date(Date.now() + hours * 3600 * 1000).toISOString();

    const newInvitation: OrganizationInvitation = {
      id: `invit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      organizationId: org.id,
      organizationName: org.name,
      email: params.email.toLowerCase().trim(),
      role: params.role,
      token,
      expiresAt,
      status: 'pending',
      invitedByUserId: params.invitedByUserId,
      invitedByName: params.invitedByName,
      createdAt: new Date().toISOString()
    };

    invitations.push(newInvitation);
    writeJSON(INVITATIONS_FILE, invitations);

    return { success: true, invitation: newInvitation };
  }

  /**
   * Accepts an invitation token and provisions team membership
   */
  static acceptInvitation(params: {
    token: string;
    userId: string;
    userName: string;
  }): { success: boolean; membership?: OrganizationMember; error?: string } {
    const invitations = readJSON<OrganizationInvitation[]>(INVITATIONS_FILE, []);
    const invIndex = invitations.findIndex(i => i.token === params.token);

    if (invIndex === -1) {
      return { success: false, error: 'Invalid or expired invitation token.' };
    }

    const invitation = invitations[invIndex];

    if (invitation.status !== 'pending') {
      return { success: false, error: `This invitation has already been ${invitation.status}.` };
    }

    if (new Date(invitation.expiresAt) < new Date()) {
      invitation.status = 'rejected';
      invitations[invIndex] = invitation;
      writeJSON(INVITATIONS_FILE, invitations);
      return { success: false, error: 'This invitation token has expired.' };
    }

    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);

    // Check if already member
    const existing = members.find(m => m.organizationId === invitation.organizationId && m.userId === params.userId);
    if (existing) {
      invitation.status = 'accepted';
      invitations[invIndex] = invitation;
      writeJSON(INVITATIONS_FILE, invitations);
      return { success: true, membership: existing };
    }

    const newMember: OrganizationMember = {
      id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      organizationId: invitation.organizationId,
      userId: params.userId,
      userEmail: invitation.email,
      userName: params.userName,
      role: invitation.role,
      status: 'active',
      joinedAt: new Date().toISOString(),
      invitedBy: invitation.invitedByUserId
    };

    members.push(newMember);
    invitation.status = 'accepted';
    invitations[invIndex] = invitation;

    writeJSON(MEMBERS_FILE, members);
    writeJSON(INVITATIONS_FILE, invitations);

    return { success: true, membership: newMember };
  }

  /**
   * Updates a member's role with strict privilege checks
   */
  static updateMemberRole(params: {
    organizationId: string;
    targetMemberId: string;
    newRole: OrganizationRole;
    actorUserId: string;
  }): { success: boolean; error?: string } {
    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);
    const actor = members.find(m => m.organizationId === params.organizationId && m.userId === params.actorUserId);

    if (!actor || (actor.role !== 'owner' && actor.role !== 'admin')) {
      return { success: false, error: 'Unauthorized: Only Owners and Admins can update member roles.' };
    }

    const targetIndex = members.findIndex(m => m.id === params.targetMemberId && m.organizationId === params.organizationId);
    if (targetIndex === -1) {
      return { success: false, error: 'Target member not found.' };
    }

    const target = members[targetIndex];

    // Cannot demote owner unless actor is owner
    if (target.role === 'owner' && actor.role !== 'owner') {
      return { success: false, error: 'Admins cannot modify the role of an Organization Owner.' };
    }

    // Cannot promote to owner unless actor is owner
    if (params.newRole === 'owner' && actor.role !== 'owner') {
      return { success: false, error: 'Only current Owner can transfer ownership.' };
    }

    target.role = params.newRole;
    members[targetIndex] = target;
    writeJSON(MEMBERS_FILE, members);

    return { success: true };
  }

  /**
   * Removes a member from an organization
   */
  static removeMember(params: {
    organizationId: string;
    targetMemberId: string;
    actorUserId: string;
  }): { success: boolean; error?: string } {
    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);
    const actor = members.find(m => m.organizationId === params.organizationId && m.userId === params.actorUserId);

    if (!actor || (actor.role !== 'owner' && actor.role !== 'admin')) {
      return { success: false, error: 'Unauthorized: Only Owners and Admins can remove members.' };
    }

    const targetIndex = members.findIndex(m => m.id === params.targetMemberId && m.organizationId === params.organizationId);
    if (targetIndex === -1) {
      return { success: false, error: 'Member not found.' };
    }

    const target = members[targetIndex];
    if (target.role === 'owner') {
      return { success: false, error: 'Organization Owner cannot be removed.' };
    }

    members.splice(targetIndex, 1);
    writeJSON(MEMBERS_FILE, members);
    return { success: true };
  }

  /**
   * Deactivates an organization
   */
  static deactivateOrganization(organizationId: string, actorUserId: string): { success: boolean; error?: string } {
    const orgs = readJSON<Organization[]>(ORGS_FILE, []);
    const orgIndex = orgs.findIndex(o => o.id === organizationId);
    if (orgIndex === -1) return { success: false, error: 'Organization not found.' };

    const members = readJSON<OrganizationMember[]>(MEMBERS_FILE, []);
    const actor = members.find(m => m.organizationId === organizationId && m.userId === actorUserId);

    if (!actor || actor.role !== 'owner') {
      return { success: false, error: 'Only the Organization Owner can deactivate an organization.' };
    }

    orgs[orgIndex].status = 'deactivated';
    orgs[orgIndex].updatedAt = new Date().toISOString();
    writeJSON(ORGS_FILE, orgs);
    return { success: true };
  }

  /**
   * BACKWARD COMPATIBILITY & DATA ISOLATION FILTER:
   * Strictly filters records by tenant.
   * If a record lacks an organizationId, it safely maps to WATECH_PRIMARY_ORG_ID.
   */
  static filterByTenant<T extends TenantScopedRecord>(items: T[], targetOrgId: string): T[] {
    return items.filter(item => {
      const recordOrg = item.organizationId || WATECH_PRIMARY_ORG_ID;
      return recordOrg === targetOrgId;
    });
  }

  /**
   * Decorates an outgoing record with explicit tenant ownership
   */
  static injectTenantOwnership<T extends object>(record: T, organizationId: string): T & { organizationId: string } {
    return {
      ...record,
      organizationId: organizationId || WATECH_PRIMARY_ORG_ID
    };
  }
}
