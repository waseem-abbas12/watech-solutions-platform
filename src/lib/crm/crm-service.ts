import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  CrmStage,
  CrmPriority,
  CrmSource,
  IndustryCategory,
  CrmContact,
  CompanyProfile,
  CrmDeal,
  CrmActivity,
  DuplicateMatchResult,
  LeadScoreBreakdown,
  CrmPipelineSummary,
} from "@/types/crm";
import { sanitizeToE164 } from "@/app/api/offers/submit/route";

const CRM_DATA_DIR = path.join(process.cwd(), "data", "crm");

// In-memory operational caches
let contactsCache: CrmContact[] = [];
let companiesCache: CompanyProfile[] = [];
let dealsCache: CrmDeal[] = [];
let activitiesCache: CrmActivity[] = [];
let isInitialized = false;

function ensureCrmDirectory(): void {
  try {
    if (!fs.existsSync(CRM_DATA_DIR)) {
      fs.mkdirSync(CRM_DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn("[CRM] Unable to create data/crm directory:", err);
  }
}

function loadCrmData(): void {
  if (isInitialized) return;
  ensureCrmDirectory();

  const loadFile = <T>(fileName: string, fallback: T[]): T[] => {
    try {
      const p = path.join(CRM_DATA_DIR, fileName);
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, "utf8");
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn(`[CRM] Failed to read ${fileName}, using fallback`, e);
    }
    return fallback;
  };

  contactsCache = loadFile("contacts.json", INITIAL_SEED_CONTACTS);
  companiesCache = loadFile("companies.json", INITIAL_SEED_COMPANIES);
  dealsCache = loadFile("deals.json", INITIAL_SEED_DEALS);
  activitiesCache = loadFile("activities.json", INITIAL_SEED_ACTIVITIES);

  isInitialized = true;
}

function persistCrmFile<T>(fileName: string, data: T[]): void {
  ensureCrmDirectory();
  try {
    const filePath = path.join(CRM_DATA_DIR, fileName);
    const tempPath = `${filePath}.${Date.now()}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.warn(`[CRM] Write failed for ${fileName} (in-memory preserved):`, err);
  }
}

// -------------------------------------------------------------
// 1. LEAD SCORING ALGORITHM
// -------------------------------------------------------------
export function calculateLeadScore(params: {
  monthlyBudgetPKR?: number;
  phone: string;
  email?: string;
  industry: IndustryCategory;
  source: CrmSource;
  itemCount?: number;
}): LeadScoreBreakdown {
  // A. Budget Score (0-30 pts)
  let budgetScore = 10;
  const budget = params.monthlyBudgetPKR || 0;
  if (budget >= 200000) budgetScore = 30;
  else if (budget >= 100000) budgetScore = 25;
  else if (budget >= 50000) budgetScore = 18;

  // B. Verified Contact Score (0-25 pts)
  let verifiedContactScore = 0;
  const { isValid: isPhoneValid } = sanitizeToE164(params.phone);
  if (isPhoneValid) verifiedContactScore += 15;
  if (params.email && params.email.includes("@") && params.email.includes(".")) verifiedContactScore += 10;

  // C. Fit Score (0-25 pts)
  let fitScore = 12;
  if (["real_estate", "furniture", "tech_software"].includes(params.industry)) fitScore = 25;
  else if (["ecommerce", "events"].includes(params.industry)) fitScore = 20;

  // D. Engagement Score (0-20 pts)
  let engagementScore = 10;
  if (params.source === "offer_builder") {
    engagementScore = 15 + Math.min(5, (params.itemCount || 1));
  } else if (params.source === "whatsapp_direct") {
    engagementScore = 18;
  }

  const totalScore = Math.min(100, budgetScore + verifiedContactScore + fitScore + engagementScore);

  return {
    budgetScore,
    verifiedContactScore,
    fitScore,
    engagementScore,
    totalScore,
  };
}

// -------------------------------------------------------------
// 2. DUPLICATE DETECTION ENGINE
// -------------------------------------------------------------
export function detectDuplicateContact(
  phone: string,
  email?: string,
  companyName?: string
): DuplicateMatchResult {
  loadCrmData();

  const { phone: normalizedPhone } = sanitizeToE164(phone);
  const normalizedEmail = email ? email.trim().toLowerCase() : "";
  const normalizedCompany = companyName ? companyName.trim().toLowerCase().replace(/[^a-z0-9]/g, "") : "";

  for (const contact of contactsCache) {
    const matchedFields: ("phone" | "email" | "businessName")[] = [];

    if (normalizedPhone && contact.phone === normalizedPhone) {
      matchedFields.push("phone");
    }

    if (normalizedEmail && contact.email && contact.email.toLowerCase() === normalizedEmail) {
      matchedFields.push("email");
    }

    if (normalizedCompany && contact.companyName) {
      const existingComp = contact.companyName.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (existingComp.length > 3 && (existingComp.includes(normalizedCompany) || normalizedCompany.includes(existingComp))) {
        matchedFields.push("businessName");
      }
    }

    if (matchedFields.length > 0) {
      let confidenceScore = 60;
      if (matchedFields.includes("phone") && matchedFields.includes("email")) confidenceScore = 100;
      else if (matchedFields.includes("phone")) confidenceScore = 90;
      else if (matchedFields.includes("email")) confidenceScore = 85;
      else if (matchedFields.includes("businessName")) confidenceScore = 70;

      return {
        hasDuplicate: true,
        confidenceScore,
        matchedFields,
        existingContact: contact,
        incomingSummary: `${phone} | ${email || "no-email"} | ${companyName || "no-company"}`,
      };
    }
  }

  return {
    hasDuplicate: false,
    confidenceScore: 0,
    matchedFields: [],
    incomingSummary: `${phone} | ${email || "no-email"}`,
  };
}

// -------------------------------------------------------------
// 3. CONTACT MANAGEMENT
// -------------------------------------------------------------
export function getAllContacts(): CrmContact[] {
  loadCrmData();
  return [...contactsCache];
}

export function getContactById(id: string): CrmContact | null {
  loadCrmData();
  return contactsCache.find((c) => c.id === id) || null;
}

export function createOrUpdateContact(data: Partial<CrmContact> & { fullName: string; phone: string }): CrmContact {
  loadCrmData();
  const { phone: cleanPhone } = sanitizeToE164(data.phone);

  const existingIndex = contactsCache.findIndex((c) => c.phone === cleanPhone || (data.id && c.id === data.id));
  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    const existing = contactsCache[existingIndex];
    const updated: CrmContact = {
      ...existing,
      ...data,
      phone: cleanPhone,
      whatsappNumber: cleanPhone,
      tags: Array.from(new Set([...existing.tags, ...(data.tags || [])])),
      internalNotes: [...existing.internalNotes, ...(data.internalNotes || [])],
      updatedAt: now,
    };
    contactsCache[existingIndex] = updated;
    persistCrmFile("contacts.json", contactsCache);
    return updated;
  }

  const newContact: CrmContact = {
    id: data.id || `CONT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    companyId: data.companyId,
    companyName: data.companyName || "Independent Individual",
    fullName: data.fullName.trim(),
    roleOrTitle: data.roleOrTitle || "Director / Founder",
    phone: cleanPhone,
    whatsappNumber: cleanPhone,
    email: data.email ? data.email.trim().toLowerCase() : undefined,
    city: data.city || "Lahore",
    country: data.country || "Pakistan",
    timezone: data.timezone || "Asia/Karachi (PKT UTC+5)",
    source: data.source || "manual_admin",
    sourceLabel: data.sourceLabel || "Manual Admin Entry",
    sourceReferenceId: data.sourceReferenceId,
    tags: data.tags || ["New Lead"],
    consent: data.consent || {
      whatsappAgreed: true,
      phoneCallAgreed: true,
      emailAgreed: false,
      consentTimestamp: now,
    },
    ownerAgentName: data.ownerAgentName || "Waseem Abbas",
    internalNotes: data.internalNotes || [],
    createdAt: now,
    updatedAt: now,
  };

  contactsCache.unshift(newContact);
  persistCrmFile("contacts.json", contactsCache);
  return newContact;
}

// -------------------------------------------------------------
// 4. PIPELINE DEALS MANAGEMENT
// -------------------------------------------------------------
export function getAllDeals(): CrmDeal[] {
  loadCrmData();
  return [...dealsCache];
}

export function getDealById(id: string): CrmDeal | null {
  loadCrmData();
  return dealsCache.find((d) => d.id === id) || null;
}

export function createDeal(dealInput: {
  title: string;
  contactName: string;
  phone: string;
  email?: string;
  companyName: string;
  city?: string;
  stage?: CrmStage;
  priority?: CrmPriority;
  source: CrmSource;
  sourceReferenceId?: string;
  industry: IndustryCategory;
  dealValueOneTime: number;
  dealValueMonthlyRetainer: number;
  expectedCloseDays?: number;
  assignedOwner?: string;
  tags?: string[];
  nextAction?: { taskDescription: string; dueDays: number };
}): CrmDeal {
  loadCrmData();

  // 1. Ensure Contact exists
  const contact = createOrUpdateContact({
    fullName: dealInput.contactName,
    phone: dealInput.phone,
    email: dealInput.email,
    companyName: dealInput.companyName,
    city: dealInput.city,
    source: dealInput.source,
    sourceReferenceId: dealInput.sourceReferenceId,
    tags: dealInput.tags,
  });

  const now = new Date();
  const year = now.getFullYear();
  const hex = crypto.randomBytes(2).toString("hex").toUpperCase();
  const dealNumber = `DEAL-${year}-${hex}`;
  const dealId = `deal-${Date.now()}`;

  const closeDays = dealInput.expectedCloseDays || 21;
  const expectedCloseDate = new Date(now.getTime() + closeDays * 86400000).toISOString();

  // Calculate 6-month projected lifetime value
  const estimatedTotalValue = dealInput.dealValueOneTime + dealInput.dealValueMonthlyRetainer * 6;

  // Calculate Lead Score
  const scoreBreakdown = calculateLeadScore({
    monthlyBudgetPKR: dealInput.dealValueMonthlyRetainer,
    phone: dealInput.phone,
    email: dealInput.email,
    industry: dealInput.industry,
    source: dealInput.source,
  });

  const nextActionObj = dealInput.nextAction
    ? {
        id: `act-${Date.now()}`,
        taskDescription: dealInput.nextAction.taskDescription,
        dueDate: new Date(now.getTime() + dealInput.nextAction.dueDays * 86400000).toISOString(),
        isCompleted: false,
        assignedTo: dealInput.assignedOwner || "Waseem Abbas",
      }
    : {
        id: `act-${Date.now()}`,
        taskDescription: "Conduct 15-Minute Discovery Strategy Consultation",
        dueDate: new Date(now.getTime() + 2 * 86400000).toISOString(),
        isCompleted: false,
        assignedTo: dealInput.assignedOwner || "Waseem Abbas",
      };

  const newDeal: CrmDeal = {
    id: dealId,
    dealNumber,
    title: dealInput.title,
    contactId: contact.id,
    contactName: contact.fullName,
    companyName: dealInput.companyName,
    phone: contact.phone,
    email: contact.email,
    city: dealInput.city || "Lahore",
    stage: dealInput.stage || "new_lead",
    stageLabel: getStageLabel(dealInput.stage || "new_lead"),
    priority: dealInput.priority || "high",
    source: dealInput.source,
    sourceReferenceId: dealInput.sourceReferenceId,
    industry: dealInput.industry,
    dealValueOneTime: dealInput.dealValueOneTime,
    dealValueMonthlyRetainer: dealInput.dealValueMonthlyRetainer,
    estimatedTotalValue,
    currency: "PKR",
    leadScore: scoreBreakdown.totalScore,
    leadScoreBreakdown: scoreBreakdown,
    expectedCloseDate,
    assignedOwner: dealInput.assignedOwner || "Waseem Abbas",
    nextAction: nextActionObj,
    tags: dealInput.tags || ["Growth Inquiry"],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  dealsCache.unshift(newDeal);
  persistCrmFile("deals.json", dealsCache);

  // Log Creation Activity
  logActivity({
    dealId,
    contactId: contact.id,
    type: "system",
    title: "Lead Created in CRM",
    description: `Originated via ${dealInput.source} (Deal: ${dealNumber}) with score ${scoreBreakdown.totalScore}/100.`,
    performerName: "System Automation",
  });

  return newDeal;
}

export function updateDealStage(dealId: string, newStage: CrmStage, lostReason?: string): CrmDeal | null {
  loadCrmData();
  const deal = dealsCache.find((d) => d.id === dealId);
  if (!deal) return null;

  const oldStage = deal.stage;
  deal.stage = newStage;
  deal.stageLabel = getStageLabel(newStage);
  deal.updatedAt = new Date().toISOString();
  if (lostReason) deal.lostReason = lostReason;

  persistCrmFile("deals.json", dealsCache);

  logActivity({
    dealId,
    contactId: deal.contactId,
    type: "stage_change",
    title: `Stage Changed to ${deal.stageLabel}`,
    description: `Moved from ${getStageLabel(oldStage)} to ${deal.stageLabel}${lostReason ? ` (Reason: ${lostReason})` : ""}.`,
    performerName: "Waseem Abbas",
  });

  return deal;
}

// -------------------------------------------------------------
// 5. ACTIVITIES & TASKS MANAGEMENT
// -------------------------------------------------------------
export function getAllActivities(dealId?: string, contactId?: string): CrmActivity[] {
  loadCrmData();
  return activitiesCache.filter((a) => {
    if (dealId && a.dealId !== dealId) return false;
    if (contactId && a.contactId !== contactId) return false;
    return true;
  });
}

export function logActivity(input: {
  dealId?: string;
  contactId: string;
  type: CrmActivity["type"];
  title: string;
  description: string;
  performerName: string;
  dueDate?: string;
}): CrmActivity {
  loadCrmData();

  const activity: CrmActivity = {
    id: `act-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    dealId: input.dealId,
    contactId: input.contactId,
    type: input.type,
    title: input.title,
    description: input.description,
    performerName: input.performerName,
    timestamp: new Date().toISOString(),
    dueDate: input.dueDate,
    isCompleted: input.type === "task" ? false : true,
  };

  activitiesCache.unshift(activity);
  persistCrmFile("activities.json", activitiesCache);
  return activity;
}

export function completeTask(activityId: string): boolean {
  loadCrmData();
  const act = activitiesCache.find((a) => a.id === activityId);
  if (!act) return false;
  act.isCompleted = true;
  persistCrmFile("activities.json", activitiesCache);
  return true;
}

// -------------------------------------------------------------
// 6. PIPELINE REVENUE SUMMARY
// -------------------------------------------------------------
export function getPipelineSummary(): CrmPipelineSummary {
  loadCrmData();
  const now = new Date().getTime();

  const stageCounts: Record<CrmStage, number> = {
    new_lead: 0,
    contacted: 0,
    qualified: 0,
    discovery: 0,
    proposal: 0,
    negotiation: 0,
    won: 0,
    lost: 0,
  };

  const stageValues: Record<CrmStage, { oneTime: number; monthly: number; total: number }> = {
    new_lead: { oneTime: 0, monthly: 0, total: 0 },
    contacted: { oneTime: 0, monthly: 0, total: 0 },
    qualified: { oneTime: 0, monthly: 0, total: 0 },
    discovery: { oneTime: 0, monthly: 0, total: 0 },
    proposal: { oneTime: 0, monthly: 0, total: 0 },
    negotiation: { oneTime: 0, monthly: 0, total: 0 },
    won: { oneTime: 0, monthly: 0, total: 0 },
    lost: { oneTime: 0, monthly: 0, total: 0 },
  };

  let totalPipelineValue = 0;
  let wonPipelineValue = 0;
  let overdueTasksCount = 0;

  for (const deal of dealsCache) {
    stageCounts[deal.stage] = (stageCounts[deal.stage] || 0) + 1;

    const val = stageValues[deal.stage] || { oneTime: 0, monthly: 0, total: 0 };
    val.oneTime += deal.dealValueOneTime;
    val.monthly += deal.dealValueMonthlyRetainer;
    val.total += deal.estimatedTotalValue;

    if (deal.stage !== "lost") {
      totalPipelineValue += deal.estimatedTotalValue;
    }
    if (deal.stage === "won") {
      wonPipelineValue += deal.estimatedTotalValue;
    }

    if (deal.nextAction && !deal.nextAction.isCompleted) {
      const due = new Date(deal.nextAction.dueDate).getTime();
      if (due < now) overdueTasksCount++;
    }
  }

  return {
    totalLeads: dealsCache.length,
    stageCounts,
    stageValues,
    totalPipelineValue,
    wonPipelineValue,
    overdueTasksCount,
  };
}

export function getStageLabel(stage: CrmStage): string {
  switch (stage) {
    case "new_lead":
      return "New Lead";
    case "contacted":
      return "Contacted";
    case "qualified":
      return "Qualified";
    case "discovery":
      return "Discovery Session";
    case "proposal":
      return "Proposal Sent";
    case "negotiation":
      return "In Negotiation";
    case "won":
      return "Closed Won";
    case "lost":
      return "Closed Lost";
    default:
      return "New Lead";
  }
}

// -------------------------------------------------------------
// 7. INITIAL REALISTIC HIGH-FIDELITY SEED DATA (Pakistani Commercial Ecosystem)
// -------------------------------------------------------------
const INITIAL_SEED_COMPANIES: CompanyProfile[] = [
  {
    id: "comp-alrehman",
    name: "Al-Rehman Developers & Estate",
    industry: "real_estate",
    industryLabel: "Real Estate Housing Society",
    city: "Lahore",
    country: "Pakistan",
    timezone: "Asia/Karachi (PKT UTC+5)",
    websiteUrl: "https://alrehmandevelopers.pk",
    annualRevenueEstimated: "PKR 50M - 200M",
    employeeCountRange: "20 - 50",
    createdAt: "2026-10-15T10:00:00Z",
    updatedAt: "2026-11-05T12:00:00Z",
  },
  {
    id: "comp-chiniotroyal",
    name: "Chiniot Royal Woodcraft",
    industry: "furniture",
    industryLabel: "Handcrafted Luxury Furniture",
    city: "Chiniot",
    country: "Pakistan",
    timezone: "Asia/Karachi (PKT UTC+5)",
    websiteUrl: "https://chiniotroyalwood.com",
    annualRevenueEstimated: "PKR 30M - 100M",
    employeeCountRange: "50 - 100 Artisans",
    createdAt: "2026-10-20T11:00:00Z",
    updatedAt: "2026-11-06T14:00:00Z",
  },
  {
    id: "comp-shahi-events",
    name: "Shahi Pakwan & Grand Banquets",
    industry: "events",
    industryLabel: "Events & Food Catering",
    city: "Islamabad",
    country: "Pakistan",
    timezone: "Asia/Karachi (PKT UTC+5)",
    annualRevenueEstimated: "PKR 25M - 80M",
    employeeCountRange: "30 - 70",
    createdAt: "2026-10-28T09:00:00Z",
    updatedAt: "2026-11-08T15:00:00Z",
  },
];

const INITIAL_SEED_CONTACTS: CrmContact[] = [
  {
    id: "cont-usman",
    companyId: "comp-alrehman",
    companyName: "Al-Rehman Developers & Estate",
    fullName: "Muhammad Usman",
    roleOrTitle: "Chief Marketing Director",
    phone: "+923001234567",
    whatsappNumber: "+923001234567",
    email: "usman@alrehmandevelopers.pk",
    city: "Lahore",
    country: "Pakistan",
    timezone: "Asia/Karachi (PKT UTC+5)",
    source: "offer_builder",
    sourceLabel: "Offer Builder Custom Scope",
    sourceReferenceId: "WTC-OFFER-20261108-9812",
    tags: ["High Net Worth", "Housing Society Project", "Fast Followup"],
    consent: {
      whatsappAgreed: true,
      phoneCallAgreed: true,
      emailAgreed: true,
      consentTimestamp: "2026-11-08T14:30:00Z",
    },
    ownerAgentName: "Waseem Abbas",
    internalNotes: [
      "Client is launching 5 Marla and 10 Marla residential inventory. Desires Meta Ads + Landing Page + WhatsApp CRM.",
      "Requires high lead response speed under 30 seconds for diaspora buyers in UAE/UK.",
    ],
    createdAt: "2026-11-08T14:30:00Z",
    updatedAt: "2026-11-09T08:00:00Z",
  },
  {
    id: "cont-tariq",
    companyId: "comp-chiniotroyal",
    companyName: "Chiniot Royal Woodcraft",
    fullName: "Mian Tariq Shehzad",
    roleOrTitle: "Managing Director",
    phone: "+923214567890",
    whatsappNumber: "+923214567890",
    email: "tariq@chiniotroyalwood.com",
    city: "Chiniot",
    country: "Pakistan",
    timezone: "Asia/Karachi (PKT UTC+5)",
    source: "website_inquiry",
    sourceLabel: "Corporate Consultation Request",
    sourceReferenceId: "INQ-2026-4412",
    tags: ["Sheesham Furniture", "Showroom Expansion", "Ready To Close"],
    consent: {
      whatsappAgreed: true,
      phoneCallAgreed: true,
      emailAgreed: false,
      consentTimestamp: "2026-11-07T12:00:00Z",
    },
    ownerAgentName: "Waseem Abbas",
    internalNotes: [
      "Wants a Next.js 16 showroom catalog website with custom order calculator.",
    ],
    createdAt: "2026-11-07T12:00:00Z",
    updatedAt: "2026-11-08T10:00:00Z",
  },
  {
    id: "cont-ayesha",
    companyId: "comp-shahi-events",
    companyName: "Shahi Pakwan & Grand Banquets",
    fullName: "Dr. Ayesha Siddiqui",
    roleOrTitle: "Executive Event Coordinator",
    phone: "+923337891234",
    whatsappNumber: "+923337891234",
    email: "events@shahipakwan.com",
    city: "Islamabad",
    country: "Pakistan",
    timezone: "Asia/Karachi (PKT UTC+5)",
    source: "referral",
    sourceLabel: "Founder Network Referral",
    tags: ["Catering & Hall", "Corporate Luncheons", "Proposal Sent"],
    consent: {
      whatsappAgreed: true,
      phoneCallAgreed: true,
      emailAgreed: true,
      consentTimestamp: "2026-11-05T16:00:00Z",
    },
    ownerAgentName: "Waseem Abbas",
    internalNotes: [
      "Needs online booking calendar and WhatsApp lead automation for wedding seasons.",
    ],
    createdAt: "2026-11-05T16:00:00Z",
    updatedAt: "2026-11-08T17:00:00Z",
  },
];

const INITIAL_SEED_DEALS: CrmDeal[] = [
  {
    id: "deal-001",
    dealNumber: "DEAL-2026-0042",
    title: "Al-Rehman Housing Project Digital Launch Engine",
    contactId: "cont-usman",
    contactName: "Muhammad Usman",
    companyName: "Al-Rehman Developers & Estate",
    phone: "+923001234567",
    email: "usman@alrehmandevelopers.pk",
    city: "Lahore",
    stage: "proposal",
    stageLabel: "Proposal Sent",
    priority: "urgent",
    source: "offer_builder",
    sourceReferenceId: "WTC-OFFER-20261108-9812",
    industry: "real_estate",
    dealValueOneTime: 95000,
    dealValueMonthlyRetainer: 85000,
    estimatedTotalValue: 605000,
    currency: "PKR",
    leadScore: 92,
    leadScoreBreakdown: {
      budgetScore: 30,
      verifiedContactScore: 25,
      fitScore: 25,
      engagementScore: 12,
      totalScore: 92,
    },
    expectedCloseDate: "2026-11-20T00:00:00Z",
    assignedOwner: "Waseem Abbas",
    nextAction: {
      id: "act-next-1",
      taskDescription: "Follow up on Sent Proposal & WhatsApp Blueprint via Call",
      dueDate: "2026-11-10T11:00:00Z",
      isCompleted: false,
      assignedTo: "Waseem Abbas",
    },
    tags: ["High Value", "Housing Society", "Next.js + Ads"],
    createdAt: "2026-11-08T14:30:00Z",
    updatedAt: "2026-11-09T08:00:00Z",
  },
  {
    id: "deal-002",
    dealNumber: "DEAL-2026-0043",
    title: "Chiniot Royal E-Commerce Woodcraft Portal",
    contactId: "cont-tariq",
    contactName: "Mian Tariq Shehzad",
    companyName: "Chiniot Royal Woodcraft",
    phone: "+923214567890",
    email: "tariq@chiniotroyalwood.com",
    city: "Chiniot",
    stage: "discovery",
    stageLabel: "Discovery Session",
    priority: "high",
    source: "website_inquiry",
    sourceReferenceId: "INQ-2026-4412",
    industry: "furniture",
    dealValueOneTime: 120000,
    dealValueMonthlyRetainer: 45000,
    estimatedTotalValue: 390000,
    currency: "PKR",
    leadScore: 84,
    leadScoreBreakdown: {
      budgetScore: 25,
      verifiedContactScore: 25,
      fitScore: 25,
      engagementScore: 9,
      totalScore: 84,
    },
    expectedCloseDate: "2026-11-25T00:00:00Z",
    assignedOwner: "Waseem Abbas",
    nextAction: {
      id: "act-next-2",
      taskDescription: "Present Custom Furniture 3D Configurator Prototype",
      dueDate: "2026-11-12T15:00:00Z",
      isCompleted: false,
      assignedTo: "Waseem Abbas",
    },
    tags: ["Chinioti Sheesham", "Web Platform", "High Fit"],
    createdAt: "2026-11-07T12:00:00Z",
    updatedAt: "2026-11-08T10:00:00Z",
  },
  {
    id: "deal-003",
    dealNumber: "DEAL-2026-0044",
    title: "Shahi Banquets WhatsApp CRM & Ad Pacing",
    contactId: "cont-ayesha",
    contactName: "Dr. Ayesha Siddiqui",
    companyName: "Shahi Pakwan & Grand Banquets",
    phone: "+923337891234",
    email: "events@shahipakwan.com",
    city: "Islamabad",
    stage: "negotiation",
    stageLabel: "In Negotiation",
    priority: "high",
    source: "referral",
    industry: "events",
    dealValueOneTime: 65000,
    dealValueMonthlyRetainer: 60000,
    estimatedTotalValue: 425000,
    currency: "PKR",
    leadScore: 88,
    leadScoreBreakdown: {
      budgetScore: 25,
      verifiedContactScore: 25,
      fitScore: 20,
      engagementScore: 18,
      totalScore: 88,
    },
    expectedCloseDate: "2026-11-16T00:00:00Z",
    assignedOwner: "Waseem Abbas",
    nextAction: {
      id: "act-next-3",
      taskDescription: "Finalize Service Agreement SLA for Winter Wedding Surge",
      dueDate: "2026-11-11T12:00:00Z",
      isCompleted: false,
      assignedTo: "Waseem Abbas",
    },
    tags: ["Catering CRM", "Fast Close", "Wedding Rush"],
    createdAt: "2026-11-05T16:00:00Z",
    updatedAt: "2026-11-08T17:00:00Z",
  },
  {
    id: "deal-004",
    dealNumber: "DEAL-2026-0045",
    title: "Apex Clinic Lahore Patient Acquisition Pipeline",
    contactId: "cont-apex",
    contactName: "Dr. Hamza Malik",
    companyName: "Apex Aesthetic & Dental Clinic",
    phone: "+923029988776",
    city: "Lahore",
    stage: "won",
    stageLabel: "Closed Won",
    priority: "medium",
    source: "meta_ads",
    industry: "healthcare",
    dealValueOneTime: 45000,
    dealValueMonthlyRetainer: 75000,
    estimatedTotalValue: 495000,
    currency: "PKR",
    leadScore: 90,
    leadScoreBreakdown: {
      budgetScore: 25,
      verifiedContactScore: 25,
      fitScore: 20,
      engagementScore: 20,
      totalScore: 90,
    },
    expectedCloseDate: "2026-11-04T00:00:00Z",
    assignedOwner: "Waseem Abbas",
    tags: ["Dental Ads", "Active Client", "High ROAS"],
    createdAt: "2026-10-25T10:00:00Z",
    updatedAt: "2026-11-04T12:00:00Z",
  },
];

const INITIAL_SEED_ACTIVITIES: CrmActivity[] = [
  {
    id: "act-01",
    dealId: "deal-001",
    contactId: "cont-usman",
    type: "call",
    title: "Introductory Strategy Call with Muhammad Usman",
    description: "Discussed ad budget comfort of PKR 250k/mo. Explained CAPI server tracking benefits.",
    performerName: "Waseem Abbas",
    timestamp: "2026-11-08T16:00:00Z",
  },
  {
    id: "act-02",
    dealId: "deal-001",
    contactId: "cont-usman",
    type: "proposal",
    title: "Custom Offer Blueprint Dispatched via WhatsApp",
    description: "Sent interactive blueprint and pricing summary (PKR 95k Setup + PKR 85k/mo).",
    performerName: "Waseem Abbas",
    timestamp: "2026-11-08T18:30:00Z",
  },
  {
    id: "act-03",
    dealId: "deal-002",
    contactId: "cont-tariq",
    type: "meeting",
    title: "Chiniot Factory & Showroom Video Conference",
    description: "Reviewed catalog categories (Bridal sets, Sheesham dining). Agreed on 3-week delivery milestone.",
    performerName: "Waseem Abbas",
    timestamp: "2026-11-08T11:00:00Z",
  },
];
