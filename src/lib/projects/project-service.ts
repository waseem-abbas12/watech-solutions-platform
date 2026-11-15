import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  ProjectRecord,
  ProjectStatus,
  ProjectPriority,
  ProjectMilestone,
  ProjectTask,
  ClientAssetRequest,
  ScopeChangeRequest,
  PublicClientProjectView,
  ServiceTypeCategory,
} from "@/types/projects";
import { getDealById } from "@/lib/crm/crm-service";

const PROJECTS_DATA_DIR = path.join(process.cwd(), "data", "projects");
const PROJECTS_FILE = path.join(PROJECTS_DATA_DIR, "projects.json");

let projectsCache: ProjectRecord[] = [];
let isInitialized = false;

function ensureDirectory(): void {
  try {
    if (!fs.existsSync(PROJECTS_DATA_DIR)) {
      fs.mkdirSync(PROJECTS_DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn("[ProjectService] Failed to create data/projects directory:", err);
  }
}

function loadProjects(): void {
  if (isInitialized) return;
  ensureDirectory();

  try {
    if (fs.existsSync(PROJECTS_FILE)) {
      const raw = fs.readFileSync(PROJECTS_FILE, "utf8");
      projectsCache = JSON.parse(raw);
      isInitialized = true;
      return;
    }
  } catch (err) {
    console.warn("[ProjectService] Failed to read projects.json, loading initial seed:", err);
  }

  projectsCache = INITIAL_SEED_PROJECTS;
  isInitialized = true;
}

function persistProjects(): void {
  ensureDirectory();
  try {
    const tempFile = `${PROJECTS_FILE}.${Date.now()}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(projectsCache, null, 2), "utf8");
    fs.renameSync(tempFile, PROJECTS_FILE);
  } catch (err) {
    console.warn("[ProjectService] Write failed (in-memory preserved):", err);
  }
}

// -------------------------------------------------------------
// 1. ONBOARDING & PROJECT CREATION
// -------------------------------------------------------------
export function onboardClientAndCreateProject(params: {
  dealId?: string;
  clientName?: string;
  contactName?: string;
  companyName?: string;
  clientPhone?: string;
  contactPhone?: string;
  clientEmail?: string;
  contactEmail?: string;
  serviceCategory?: ServiceTypeCategory;
  serviceCategoryLabel?: string;
  title?: string;
  scopeSummary?: string;
  deliverables?: string[];
  selectedServiceNames?: string[];
  explicitExclusions?: string[];
  totalAgreedValuePKR?: number;
  dealValuePKR?: number;
  monthlyRetainerPKR?: number;
  assignedLead?: string;
  assignedLeadAgent?: string;
  targetLaunchDays?: number;
}): ProjectRecord {
  loadProjects();

  const clientName = (params.clientName || params.contactName || "Valued Client").trim();
  const companyName = (params.companyName || "Client Enterprise").trim();
  const clientPhone = (params.clientPhone || params.contactPhone || "+92 300 0000000").trim();
  const clientEmail = (params.clientEmail || params.contactEmail || "").trim().toLowerCase();
  const title = (params.title || `${companyName} - Digital Growth Platform`).trim();
  const scopeSummary = (params.scopeSummary || `Comprehensive digital growth engineering & deployment for ${companyName}`).trim();
  const deliverables = params.deliverables && params.deliverables.length > 0 
    ? params.deliverables 
    : (params.selectedServiceNames || ["Custom Web Platform", "Lead Generation Pipeline", "CRM Setup"]);
  const totalAgreedValuePKR = params.totalAgreedValuePKR ?? params.dealValuePKR ?? 250000;
  const assignedLead = params.assignedLead || params.assignedLeadAgent || "Waseem Abbas";
  const serviceCategory: ServiceTypeCategory = params.serviceCategory || "digital_services";

  const now = new Date();
  const year = now.getFullYear();
  const hex = crypto.randomBytes(2).toString("hex").toUpperCase();
  const projectNumber = `PRJ-${year}-${hex}`;
  const projectId = `prj-${Date.now()}`;

  const launchDays = params.targetLaunchDays || 21;
  const targetLaunchDate = new Date(now.getTime() + launchDays * 86400000).toISOString();

  // Generate 3 Standard Commercial Milestones (40% / 30% / 30%)
  const total = totalAgreedValuePKR;
  const m1Amount = Math.round(total * 0.4);
  const m2Amount = Math.round(total * 0.3);
  const m3Amount = total - (m1Amount + m2Amount);

  const milestones: ProjectMilestone[] = [
    {
      id: `ms-${Date.now()}-1`,
      projectId,
      title: "Phase 1: Architecture Blueprint & Asset Handshake",
      description: "Client brand assets collection, domain verification, and kickoff consultation.",
      deliverablesSummary: ["Strategic Roadmap", "Brand Style Guide Alignment", "Account Onboarding"],
      amountPKR: m1Amount,
      percentage: 40,
      dueDate: new Date(now.getTime() + 5 * 86400000).toISOString(),
      isCompleted: false,
      paymentStatus: "pending",
    },
    {
      id: `ms-${Date.now()}-2`,
      projectId,
      title: "Phase 2: Core Engineering & Campaign Deployment",
      description: "Development sprint, Next.js page coding, CAPI server tracking, and creative asset batch.",
      deliverablesSummary: ["Live Staging Platform", "Meta & Google Ad Sets Configured", "WhatsApp Automation Sync"],
      amountPKR: m2Amount,
      percentage: 30,
      dueDate: new Date(now.getTime() + 14 * 86400000).toISOString(),
      isCompleted: false,
      paymentStatus: "pending",
    },
    {
      id: `ms-${Date.now()}-3`,
      projectId,
      title: "Phase 3: QA Review, Pacing Verification & Final Launch",
      description: "Speed testing, lead latency validation (<30s), live traffic cutover, and client sign-off.",
      deliverablesSummary: ["Production Cutover", "Admin Training SOP Walkthrough", "Final Handover"],
      amountPKR: m3Amount,
      percentage: 30,
      dueDate: targetLaunchDate,
      isCompleted: false,
      paymentStatus: "pending",
    },
  ];

  // Initial Tasks
  const tasks: ProjectTask[] = [
    {
      id: `tsk-${Date.now()}-1`,
      projectId,
      milestoneId: milestones[0].id,
      title: "Collect Client Brand Assets & Access Permissions",
      description: "Follow up for high-res logo vectors, domain registrar, and Meta Business Partner ID invitation.",
      status: "in_progress",
      priority: "urgent",
      assignedTo: params.assignedLead || "Waseem Abbas",
      assignedRole: "Operations Lead",
      dueDate: new Date(now.getTime() + 3 * 86400000).toISOString(),
      isClientVisible: true,
      internalComments: [
        {
          id: `cmt-1`,
          author: "Waseem Abbas",
          comment: "Client confirmed logo vectors will be shared via Google Drive link.",
          createdAt: now.toISOString(),
        },
      ],
    },
    {
      id: `tsk-${Date.now()}-2`,
      projectId,
      milestoneId: milestones[0].id,
      title: "Technical Discovery Call & Schema Alignment",
      description: "Verify property / product inventory taxonomy and WhatsApp qualification workflow.",
      status: "todo",
      priority: "high",
      assignedTo: params.assignedLead || "Waseem Abbas",
      assignedRole: "Growth Architect",
      dueDate: new Date(now.getTime() + 5 * 86400000).toISOString(),
      isClientVisible: true,
      internalComments: [],
    },
  ];

  // Standard Safe Asset Requests (Strictly NO plain-text passwords)
  const assetRequests: ClientAssetRequest[] = [
    {
      id: `ast-${Date.now()}-1`,
      projectId,
      category: "logo_branding",
      title: "Vector Logo Suite & Brand Color Codes",
      instructions: "Please share high-resolution SVG, PNG or AI files of your official business logo.",
      securityNotice: "Standard secure upload via cloud drive link.",
      status: "pending_client",
    },
    {
      id: `ast-${Date.now()}-2`,
      projectId,
      category: "ad_account_access",
      title: "Meta Business Manager Partner Invitation",
      instructions: "Invite WATECH Solutions Partner ID: 923270831470 as 'Agency Partner' inside your Meta Business Portfolio.",
      securityNotice: "NEVER submit personal Facebook/Instagram passwords. Access must be granted through official Meta Business Partner delegation.",
      status: "pending_client",
    },
    {
      id: `ast-${Date.now()}-3`,
      projectId,
      category: "domain_dns",
      title: "Domain DNS Delegation (Cloudflare / Registrar)",
      instructions: "Delegate DNS management or add the provided TXT/CNAME records for Next.js 16 high-speed hosting.",
      securityNotice: "Do not send domain account credentials. We provide DNS TXT records to apply safely.",
      status: "pending_client",
    },
  ];

  const project: ProjectRecord = {
    id: projectId,
    projectNumber,
    dealId: params.dealId,
    clientName,
    companyName,
    clientPhone,
    clientEmail,
    serviceCategory,
    serviceCategoryLabel: params.serviceCategoryLabel || "Growth Ecosystem",
    title,
    scopeSummary,
    deliverables,
    explicitExclusions: params.explicitExclusions || ["Unbudgeted third-party software licenses", "Manual physical telecalling"],
    status: "planning",
    priority: "high",
    startDate: now.toISOString(),
    targetLaunchDate,
    progressPercentage: 0,
    totalAgreedValuePKR,
    totalPaidPKR: 0,
    monthlyRetainerPKR: params.monthlyRetainerPKR || 0,
    assignedLead,
    teamMembers: [
      { name: assignedLead, role: "Principal Growth Strategist" },
      { name: "Senior Next.js Developer", role: "Lead Frontend Engineer" },
      { name: "Meta Ads Operations Lead", role: "Paid Acquisition Specialist" },
    ],
    milestones,
    tasks,
    assetRequests,
    changeRequests: [],
    clientUpdatesLog: [
      {
        id: `upd-${Date.now()}`,
        headline: "Project Officially Onboarded & Kickoff Initiated",
        message: "Welcome to WATECH Solutions. Your project space is active and our operations team has begun Phase 1 architecture.",
        publishedAt: now.toISOString(),
        author: params.assignedLead || "Waseem Abbas",
      },
    ],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  projectsCache.unshift(project);
  persistProjects();
  return project;
}

// -------------------------------------------------------------
// 2. RETRIEVAL & QUERYING
// -------------------------------------------------------------
export function getAllProjects(filters?: {
  status?: string;
  priority?: string;
  category?: string;
  search?: string;
}): ProjectRecord[] {
  loadProjects();
  let list = [...projectsCache];

  if (!filters) return list;

  if (filters.status && filters.status !== "all") {
    list = list.filter((p) => p.status === filters.status);
  }
  if (filters.priority && filters.priority !== "all") {
    list = list.filter((p) => p.priority === filters.priority);
  }
  if (filters.category && filters.category !== "all") {
    list = list.filter((p) => p.serviceCategory === filters.category);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.companyName.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.projectNumber.toLowerCase().includes(q)
    );
  }

  return list;
}

export function getProjectById(idOrNumber: string): ProjectRecord | null {
  loadProjects();
  return projectsCache.find((p) => p.id === idOrNumber || p.projectNumber === idOrNumber) || null;
}

// -------------------------------------------------------------
// 3. PROJECT STATUS & PROGRESSION
// -------------------------------------------------------------
export function updateProjectStatus(projectId: string, newStatus: ProjectStatus): ProjectRecord | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  project.status = newStatus;
  project.updatedAt = new Date().toISOString();
  if (newStatus === "completed") {
    project.completedAt = new Date().toISOString();
    project.progressPercentage = 100;
  }

  persistProjects();
  return project;
}

// -------------------------------------------------------------
// 4. TASKS & PROGRESS MANAGEMENT
// -------------------------------------------------------------
export function addProjectTask(
  projectId: string,
  taskInput: {
    title: string;
    description?: string;
    priority?: ProjectPriority;
    assignedTo?: string;
    assignedRole?: string;
    dueDate?: string;
    milestoneId?: string;
    isClientVisible?: boolean;
  }
): ProjectTask | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  const now = new Date();
  const task: ProjectTask = {
    id: `tsk-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    projectId,
    milestoneId: taskInput.milestoneId,
    title: taskInput.title.trim(),
    description: taskInput.description ? taskInput.description.trim() : undefined,
    status: "todo",
    priority: taskInput.priority || "medium",
    assignedTo: taskInput.assignedTo || project.assignedLead,
    assignedRole: taskInput.assignedRole || "Specialist",
    dueDate: taskInput.dueDate || new Date(now.getTime() + 5 * 86400000).toISOString(),
    isClientVisible: taskInput.isClientVisible ?? true,
    internalComments: [],
  };

  project.tasks.push(task);
  recalculateProjectProgress(project);
  project.updatedAt = now.toISOString();

  persistProjects();
  return task;
}

export function completeProjectTask(projectId: string, taskId: string): boolean {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return false;

  const task = project.tasks.find((t) => t.id === taskId);
  if (!task) return false;

  task.status = "completed";
  task.completedAt = new Date().toISOString();
  recalculateProjectProgress(project);
  project.updatedAt = new Date().toISOString();

  persistProjects();
  return true;
}

function recalculateProjectProgress(project: ProjectRecord): void {
  if (project.tasks.length === 0) return;
  const completed = project.tasks.filter((t) => t.status === "completed").length;
  project.progressPercentage = Math.round((completed / project.tasks.length) * 100);
}

// -------------------------------------------------------------
// 5. MILESTONE & PAYMENT TRACKING
// -------------------------------------------------------------
export function updateMilestonePayment(
  projectId: string,
  milestoneId: string,
  status: ProjectMilestone["paymentStatus"],
  paymentReference?: string
): ProjectMilestone | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  const milestone = project.milestones.find((m) => m.id === milestoneId);
  if (!milestone) return null;

  // Strict Payment Verification: Cannot mark paid without reference!
  if (status === "paid" && (!paymentReference || paymentReference.trim().length === 0)) {
    throw new Error("Payment verification failed: Transaction reference ID is mandatory to mark milestone as paid.");
  }

  milestone.paymentStatus = status;
  if (paymentReference) milestone.paymentReference = paymentReference.trim();
  if (status === "paid") {
    milestone.paymentReceivedAt = new Date().toISOString();
    milestone.isCompleted = true;
    milestone.completedAt = new Date().toISOString();
  }

  project.updatedAt = new Date().toISOString();
  persistProjects();
  return milestone;
}

// -------------------------------------------------------------
// 6. FORMAL SCOPE CHANGE REQUESTS
// -------------------------------------------------------------
export function submitChangeRequest(
  projectId: string,
  input: {
    originalScopeDescription: string;
    requestedChangeDescription: string;
    justification: string;
    costImpactPKR: number;
    timelineImpactDays: number;
    requestedBy: string;
  }
): ScopeChangeRequest | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  const count = project.changeRequests.length + 1;
  const changeNumber = `CR-${new Date().getFullYear()}-${String(count).padStart(3, "0")}`;

  const cr: ScopeChangeRequest = {
    id: `cr-${Date.now()}`,
    projectId,
    changeNumber,
    originalScopeDescription: input.originalScopeDescription.trim(),
    requestedChangeDescription: input.requestedChangeDescription.trim(),
    justification: input.justification.trim(),
    costImpactPKR: Number(input.costImpactPKR) || 0,
    timelineImpactDays: Number(input.timelineImpactDays) || 0,
    status: "pending_approval",
    requestedBy: input.requestedBy.trim(),
    createdAt: new Date().toISOString(),
  };

  project.changeRequests.push(cr);
  project.updatedAt = new Date().toISOString();

  persistProjects();
  return cr;
}

export function reviewChangeRequest(
  projectId: string,
  changeRequestId: string,
  status: "approved" | "rejected",
  reviewerName: string
): ScopeChangeRequest | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  const cr = project.changeRequests.find((c) => c.id === changeRequestId);
  if (!cr) return null;

  cr.status = status;
  cr.reviewedBy = reviewerName;
  cr.reviewedAt = new Date().toISOString();

  // If approved: Adjust project commercial scope safely (no silent scope expansion)
  if (status === "approved") {
    project.totalAgreedValuePKR += cr.costImpactPKR;

    if (cr.timelineImpactDays > 0) {
      const currentTarget = new Date(project.targetLaunchDate).getTime();
      project.targetLaunchDate = new Date(currentTarget + cr.timelineImpactDays * 86400000).toISOString();
    }

    // Append to scope deliverables list
    project.deliverables.push(`[Approved CR: ${cr.changeNumber}] ${cr.requestedChangeDescription}`);

    // Create milestone addendum for billing alignment if cost impact exists
    if (cr.costImpactPKR > 0) {
      project.milestones.push({
        id: `ms-${Date.now()}-cr`,
        projectId: project.id,
        title: `Milestone Addendum: ${cr.changeNumber}`,
        description: cr.requestedChangeDescription,
        deliverablesSummary: [cr.requestedChangeDescription],
        amountPKR: cr.costImpactPKR,
        dueDate: project.targetLaunchDate,
        isCompleted: false,
        paymentStatus: "pending",
      });
    }
  }

  project.updatedAt = new Date().toISOString();
  persistProjects();
  return cr;
}

// -------------------------------------------------------------
// 7. CLIENT ASSET REQUESTS WORKFLOW
// -------------------------------------------------------------
export function fulfillAssetRequest(
  projectId: string,
  assetRequestId: string,
  assetUrl?: string,
  notes?: string
): ClientAssetRequest | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  const asset = project.assetRequests.find((a) => a.id === assetRequestId);
  if (!asset) return null;

  asset.status = "submitted";
  asset.submittedAssetUrl = assetUrl;
  asset.submittedNotes = notes;
  asset.submittedAt = new Date().toISOString();

  project.updatedAt = new Date().toISOString();
  persistProjects();
  return asset;
}

export function approveAssetRequest(
  projectId: string,
  assetRequestId: string,
  approved: boolean,
  rejectionReason?: string
): ClientAssetRequest | null {
  loadProjects();
  const project = projectsCache.find((p) => p.id === projectId);
  if (!project) return null;

  const asset = project.assetRequests.find((a) => a.id === assetRequestId);
  if (!asset) return null;

  if (approved) {
    asset.status = "approved";
    asset.approvedAt = new Date().toISOString();
  } else {
    asset.status = "rejected";
    asset.rejectionReason = rejectionReason || "Asset does not meet quality specifications.";
  }

  project.updatedAt = new Date().toISOString();
  persistProjects();
  return asset;
}

// -------------------------------------------------------------
// 8. SECURE CLIENT-FACING PROJECT VIEW (Strict Data Isolation)
// -------------------------------------------------------------
export function getPublicClientProjectView(projectNumber: string): PublicClientProjectView | null {
  loadProjects();
  const project = projectsCache.find((p) => p.projectNumber === projectNumber || p.id === projectNumber);
  if (!project) return null;

  let statusLabel = "Planning & Architecture";
  if (project.status === "in_progress") statusLabel = "Development Sprint in Progress";
  else if (project.status === "review") statusLabel = "Quality Assurance & Client Review";
  else if (project.status === "completed") statusLabel = "Completed & Launched";

  return {
    projectNumber: project.projectNumber,
    companyName: project.companyName,
    title: project.title,
    serviceCategoryLabel: project.serviceCategoryLabel,
    status: project.status,
    statusLabel,
    progressPercentage: project.progressPercentage,
    targetLaunchDate: project.targetLaunchDate,
    milestones: project.milestones.map((m) => ({
      title: m.title,
      isCompleted: m.isCompleted,
      dueDate: m.dueDate,
    })),
    pendingAssetRequests: project.assetRequests
      .filter((a) => a.status === "pending_client")
      .map((a) => ({
        id: a.id,
        title: a.title,
        instructions: a.instructions,
        status: a.status,
      })),
    recentUpdates: project.clientUpdatesLog.map((u) => ({
      headline: u.headline,
      message: u.message,
      publishedAt: u.publishedAt,
    })),
  };
}

// -------------------------------------------------------------
// 9. HIGH-FIDELITY INITIAL SEED DATA
// -------------------------------------------------------------
const INITIAL_SEED_PROJECTS: ProjectRecord[] = [
  {
    id: "prj-seed-01",
    projectNumber: "PRJ-2026-0089",
    clientName: "Muhammad Usman",
    companyName: "Al-Rehman Developers & Estate",
    clientPhone: "+923001234567",
    clientEmail: "usman@alrehmandevelopers.pk",
    serviceCategory: "performance_marketing",
    serviceCategoryLabel: "Performance Marketing & Landing Page",
    title: "Al-Rehman DHA Phase 9 Commercial Project Launch",
    scopeSummary: "Full commercial launch including Next.js conversion landing page, Meta Ads engine, CAPI tracking, and WhatsApp CRM bot.",
    deliverables: [
      "Custom Next.js 16 High-Converting Landing Page",
      "Meta Ads Performance Campaigns (4 ad sets)",
      "Server-Side CAPI Gateway Setup",
      "24/7 WhatsApp AI Qualification Chatbot",
    ],
    explicitExclusions: ["Unbudgeted third-party software licenses", "Manual physical telecalling"],
    status: "in_progress",
    priority: "urgent",
    startDate: "2026-11-01T10:00:00Z",
    targetLaunchDate: "2026-11-21T18:00:00Z",
    progressPercentage: 45,
    totalAgreedValuePKR: 180000,
    monthlyRetainerPKR: 85000,
    assignedLead: "Waseem Abbas",
    teamMembers: [
      { name: "Waseem Abbas", role: "Principal Growth Strategist" },
      { name: "Ahmed Raza", role: "Lead Fullstack Engineer" },
      { name: "Zainab Ali", role: "Creative & Copy Lead" },
    ],
    milestones: [
      {
        id: "ms-seed-1",
        projectId: "prj-seed-01",
        title: "Milestone 1: Blueprint & Architecture Handshake",
        description: "Brand alignment, DNS cutover, and ad account CAPI configuration.",
        deliverablesSummary: ["Landing Page Wireframe", "Pixel Verification"],
        amountPKR: 54000,
        dueDate: "2026-11-06T18:00:00Z",
        isCompleted: true,
        completedAt: "2026-11-06T16:00:00Z",
        paymentStatus: "paid",
        paymentReference: "TRX-HBL-998822",
        paymentReceivedAt: "2026-11-06T16:00:00Z",
      },
      {
        id: "ms-seed-2",
        projectId: "prj-seed-01",
        title: "Milestone 2: Staging Platform & Creative Batch",
        description: "Landing page interactive build and 8 high-CTR video ad creatives.",
        deliverablesSummary: ["Staging Link", "Creative Asset Pack"],
        amountPKR: 72000,
        dueDate: "2026-11-14T18:00:00Z",
        isCompleted: false,
        paymentStatus: "invoiced",
      },
      {
        id: "ms-seed-3",
        projectId: "prj-seed-01",
        title: "Milestone 3: Live Traffic Cutover & Lead Pacing",
        description: "Live campaign launch, WhatsApp bot monitoring, and daily ROAS tuning.",
        deliverablesSummary: ["Live Launch", "Dashboard Handover"],
        amountPKR: 54000,
        dueDate: "2026-11-21T18:00:00Z",
        isCompleted: false,
        paymentStatus: "pending",
      },
    ],
    tasks: [
      {
        id: "tsk-seed-1",
        projectId: "prj-seed-01",
        title: "Deploy Next.js Staging Environment on Vercel",
        description: "Connect custom domain subdomain and test SSL.",
        status: "completed",
        priority: "high",
        assignedTo: "Ahmed Raza",
        assignedRole: "Lead Fullstack Engineer",
        dueDate: "2026-11-05T18:00:00Z",
        completedAt: "2026-11-05T15:00:00Z",
        isClientVisible: true,
        internalComments: [],
      },
      {
        id: "tsk-seed-2",
        projectId: "prj-seed-01",
        title: "Produce 8 High-CTR Ad Creatives for Lahore Real Estate",
        description: "Focus on 5 and 10 Marla installment plans.",
        status: "in_progress",
        priority: "urgent",
        assignedTo: "Zainab Ali",
        assignedRole: "Creative Lead",
        dueDate: "2026-11-12T18:00:00Z",
        isClientVisible: true,
        internalComments: [],
      },
    ],
    assetRequests: [
      {
        id: "ast-seed-1",
        projectId: "prj-seed-01",
        category: "logo_branding",
        title: "Official Housing Society Master Plan PDF & Vector Logo",
        instructions: "Please upload approved town planning layout map and high-res vector logos.",
        securityNotice: "Shared via private client Drive link.",
        status: "approved",
        submittedAssetUrl: "https://drive.google.com/sample-society-plan",
        submittedAt: "2026-11-03T10:00:00Z",
        approvedAt: "2026-11-03T12:00:00Z",
      },
      {
        id: "ast-seed-2",
        projectId: "prj-seed-01",
        category: "ad_account_access",
        title: "Meta Business Manager Partner Invitation",
        instructions: "Invite WATECH Agency Partner ID: 923270831470.",
        securityNotice: "Never send raw passwords. Invite via Meta Business Portfolio partner sharing.",
        status: "approved",
        submittedAt: "2026-11-04T14:00:00Z",
        approvedAt: "2026-11-04T15:00:00Z",
      },
    ],
    changeRequests: [],
    clientUpdatesLog: [
      {
        id: "upd-seed-1",
        headline: "Staging URL Active & Creative Batch in Production",
        message: "Milestone 1 completed successfully. The development team has launched the staging server and ad creatives are in progress.",
        publishedAt: "2026-11-07T10:00:00Z",
        author: "Waseem Abbas",
      },
    ],
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-07T10:00:00Z",
  },
];
