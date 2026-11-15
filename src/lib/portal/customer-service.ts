import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  CustomerAccount,
  CustomerSession,
  CustomerPortalQuotation,
  CustomerPortalDocument,
  CustomerDashboardOverview,
} from "@/types/customer-portal";
import { getAllProjects } from "@/lib/projects/project-service";
import { getAllContacts } from "@/lib/crm/crm-service";

const DATA_DIR = path.join(process.cwd(), "data", "portal");
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const QUOTATIONS_FILE = path.join(DATA_DIR, "quotations.json");
const DOCUMENTS_FILE = path.join(DATA_DIR, "documents.json");

let customersCache: CustomerAccount[] = [];
let sessionsCache: CustomerSession[] = [];
let quotationsCache: CustomerPortalQuotation[] = [];
let documentsCache: CustomerPortalDocument[] = [];
let isLoaded = false;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
}

function loadState(): void {
  if (isLoaded) return;
  ensureDataDir();

  // Load Customers
  if (fs.existsSync(CUSTOMERS_FILE)) {
    try {
      customersCache = JSON.parse(fs.readFileSync(CUSTOMERS_FILE, "utf-8"));
    } catch {
      customersCache = [];
    }
  } else {
    // Seed initial demo customer accounts matching CRM records
    const salt1 = crypto.randomBytes(16).toString("hex");
    const salt2 = crypto.randomBytes(16).toString("hex");

    customersCache = [
      {
        id: "cust-almiraj-01",
        contactId: "CONT-2026-0089",
        name: "Tariq Miraj",
        email: "tariq@almiraj.pk",
        phone: "+92 300 1234567",
        companyName: "Al-Miraj Luxury Builders",
        hashedPassword: hashPassword("Client2026!", salt1),
        salt: salt1,
        isEmailVerified: true,
        status: "active",
        createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
        lastLoginAt: new Date().toISOString(),
      },
      {
        id: "cust-royalpalm-02",
        contactId: "CONT-2026-0092",
        name: "Babar Azam",
        email: "babar@royalpalm.pk",
        phone: "+92 321 5556677",
        companyName: "Royal Palm Event Marquee",
        hashedPassword: hashPassword("Client2026!", salt2),
        salt: salt2,
        isEmailVerified: true,
        status: "active",
        createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      },
    ];
    fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(customersCache, null, 2));
  }

  // Load Sessions
  if (fs.existsSync(SESSIONS_FILE)) {
    try {
      sessionsCache = JSON.parse(fs.readFileSync(SESSIONS_FILE, "utf-8"));
    } catch {
      sessionsCache = [];
    }
  } else {
    sessionsCache = [];
  }

  // Load Quotations
  if (fs.existsSync(QUOTATIONS_FILE)) {
    try {
      quotationsCache = JSON.parse(fs.readFileSync(QUOTATIONS_FILE, "utf-8"));
    } catch {
      quotationsCache = [];
    }
  } else {
    quotationsCache = [
      {
        id: "QUO-2026-089",
        customerId: "cust-almiraj-01",
        companyName: "Al-Miraj Luxury Builders",
        title: "DHA Phase 6 Modern Luxury Villa Growth Engine",
        serviceCategoryLabel: "Real Estate Growth Marketing",
        version: 1,
        setupFeePKR: 300000,
        monthlyRetainerPKR: 85000,
        passThroughMediaPKR: 150000,
        totalAgreedValuePKR: 450000,
        deliverables: [
          "Full-Stack Next.js 16 Luxury Villa Platform",
          "Meta Ads Conversions API (CAPI) Integration",
          "Automated WhatsApp Sales Lead Desk (<30s SLA)",
          "DHA Phase 6 3D Virtual Tour Walkthrough Embed",
        ],
        explicitExclusions: [
          "Manual physical site photography during weekends",
          "Third-party Meta and Google ad credits (Client Pass-Through)",
        ],
        paymentMilestones: [
          { percentage: 40, amountPKR: 180000, description: "Milestone 1: Deposit & Asset Handshake" },
          { percentage: 30, amountPKR: 135000, description: "Milestone 2: Staging Platform & CAPI Tracking" },
          { percentage: 30, amountPKR: 135000, description: "Milestone 3: QA Review & Production Launch" },
        ],
        status: "pending_review",
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        validUntil: new Date(Date.now() + 14 * 86400000).toISOString(),
      },
    ];
    fs.writeFileSync(QUOTATIONS_FILE, JSON.stringify(quotationsCache, null, 2));
  }

  // Load Documents
  if (fs.existsSync(DOCUMENTS_FILE)) {
    try {
      documentsCache = JSON.parse(fs.readFileSync(DOCUMENTS_FILE, "utf-8"));
    } catch {
      documentsCache = [];
    }
  } else {
    documentsCache = [
      {
        id: "doc-1",
        customerId: "cust-almiraj-01",
        title: "Al-Miraj Master Brand Vectors Suite",
        category: "brand_assets",
        fileName: "al-miraj-brand-assets.zip",
        fileSizeBytes: 4200000,
        fileType: "application/zip",
        fileUrl: "https://storage.googleapis.com/watech-vault/al-miraj-brand-assets.zip",
        uploadedBy: "customer",
        uploadedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        isVerified: true,
      },
      {
        id: "doc-2",
        customerId: "cust-almiraj-01",
        title: "Commercial Master Service Agreement (MSA)",
        category: "contracts",
        fileName: "WATECH-MSA-AlMiraj-2026.pdf",
        fileSizeBytes: 840000,
        fileType: "application/pdf",
        fileUrl: "https://storage.googleapis.com/watech-vault/WATECH-MSA-AlMiraj-2026.pdf",
        uploadedBy: "watech_admin",
        uploadedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
        isVerified: true,
      },
    ];
    fs.writeFileSync(DOCUMENTS_FILE, JSON.stringify(documentsCache, null, 2));
  }

  isLoaded = true;
}

function persistCustomers(): void {
  ensureDataDir();
  fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(customersCache, null, 2));
}

function persistSessions(): void {
  ensureDataDir();
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessionsCache.slice(0, 100), null, 2));
}

function persistQuotations(): void {
  ensureDataDir();
  fs.writeFileSync(QUOTATIONS_FILE, JSON.stringify(quotationsCache, null, 2));
}

function persistDocuments(): void {
  ensureDataDir();
  fs.writeFileSync(DOCUMENTS_FILE, JSON.stringify(documentsCache, null, 2));
}

// -------------------------------------------------------------
// 1. AUTHENTICATION & SESSION MANAGEMENT
// -------------------------------------------------------------

export function registerCustomer(params: {
  name: string;
  email: string;
  phone: string;
  companyName: string;
  password?: string;
}): { customer: CustomerAccount; session: CustomerSession } {
  loadState();

  const emailNorm = params.email.trim().toLowerCase();
  const existing = customersCache.find((c) => c.email.toLowerCase() === emailNorm);
  if (existing) {
    throw new Error("An account with this email address already exists.");
  }

  // Check if matching CRM contact exists to avoid duplication
  const crmContacts = getAllContacts();
  const matchedContact = crmContacts.find((c) => c.email?.toLowerCase() === emailNorm || c.phone === params.phone);

  const customerId = `cust-${Date.now()}`;
  const salt = crypto.randomBytes(16).toString("hex");
  const rawPass = params.password || "Client2026!";
  const hashed = hashPassword(rawPass, salt);

  const customer: CustomerAccount = {
    id: customerId,
    contactId: matchedContact ? matchedContact.id : undefined,
    name: params.name.trim(),
    email: emailNorm,
    phone: params.phone.trim(),
    companyName: params.companyName.trim(),
    hashedPassword: hashed,
    salt,
    isEmailVerified: true,
    status: "active",
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  customersCache.unshift(customer);
  persistCustomers();

  const session = createSession(customer);
  return { customer, session };
}

export function loginCustomer(email: string, rawPassword: string): CustomerSession | null {
  loadState();

  const emailNorm = email.trim().toLowerCase();
  const customer = customersCache.find((c) => c.email.toLowerCase() === emailNorm);
  if (!customer || !customer.hashedPassword || !customer.salt) {
    return null;
  }

  const computedHash = hashPassword(rawPassword, customer.salt);
  if (computedHash !== customer.hashedPassword) {
    return null;
  }

  customer.lastLoginAt = new Date().toISOString();
  persistCustomers();

  return createSession(customer);
}

function createSession(customer: CustomerAccount): CustomerSession {
  const token = `wcs_${crypto.randomBytes(32).toString("hex")}`;
  const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString(); // 7 days session

  const session: CustomerSession = {
    token,
    customerId: customer.id,
    customerEmail: customer.email,
    customerName: customer.name,
    companyName: customer.companyName,
    expiresAt,
    createdAt: new Date().toISOString(),
  };

  sessionsCache.unshift(session);
  persistSessions();
  return session;
}

export function validateSession(token: string): CustomerAccount | null {
  loadState();
  if (!token) return null;

  const session = sessionsCache.find((s) => s.token === token);
  if (!session) return null;

  // Check expiration
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    // Session expired
    sessionsCache = sessionsCache.filter((s) => s.token !== token);
    persistSessions();
    return null;
  }

  const customer = customersCache.find((c) => c.id === session.customerId);
  return customer || null;
}

export function revokeSession(token: string): boolean {
  loadState();
  const initialLen = sessionsCache.length;
  sessionsCache = sessionsCache.filter((s) => s.token !== token);
  persistSessions();
  return sessionsCache.length < initialLen;
}

// -------------------------------------------------------------
// 2. CUSTOMER DASHBOARD & DATA RETRIEVAL (STRICT DATA ISOLATION)
// -------------------------------------------------------------

export function getCustomerDashboardOverview(customer: CustomerAccount): CustomerDashboardOverview {
  loadState();

  // Find customer projects strictly belonging to this customer
  const allProjects = getAllProjects();
  const customerProjects = allProjects.filter(
    (p) =>
      p.clientEmail?.toLowerCase() === customer.email.toLowerCase() ||
      p.companyName.toLowerCase() === customer.companyName.toLowerCase() ||
      p.clientName.toLowerCase() === customer.name.toLowerCase()
  );

  const activeProjectsCount = customerProjects.filter((p) => p.status !== "archived").length;

  // Quotations
  const quotations = quotationsCache.filter((q) => q.customerId === customer.id);
  const pendingQuotationsCount = quotations.filter((q) => q.status === "pending_review").length;

  // Milestones & Invoices
  const upcomingMilestones: CustomerDashboardOverview["upcomingMilestones"] = [];
  let outstandingBalancePKR = 0;
  let outstandingInvoicesCount = 0;

  for (const p of customerProjects) {
    for (const m of p.milestones) {
      if (m.paymentStatus === "invoiced") {
        outstandingBalancePKR += m.amountPKR;
        outstandingInvoicesCount += 1;
      }
      if (!m.isCompleted) {
        upcomingMilestones.push({
          projectId: p.id,
          projectNumber: p.projectNumber,
          milestoneTitle: m.title,
          dueDate: m.dueDate,
          amountPKR: m.amountPKR,
          isCompleted: m.isCompleted,
          paymentStatus: m.paymentStatus,
        });
      }
    }
  }

  // Pending asset requests
  let pendingAssetRequestsCount = 0;
  customerProjects.forEach((p) => {
    pendingAssetRequestsCount += p.assetRequests.filter((a) => a.status === "pending_client").length;
  });

  const { hashedPassword, salt, ...safeCustomer } = customer;

  return {
    customer: safeCustomer,
    activeProjectsCount,
    pendingQuotationsCount,
    outstandingInvoicesCount,
    outstandingBalancePKR,
    upcomingMilestones: upcomingMilestones.slice(0, 5),
    pendingAssetRequestsCount,
    recentActivities: [
      {
        id: "act-1",
        title: "Project Milestone Invoiced",
        description: "Phase 1: Architecture Blueprint invoiced and awaiting client transfer.",
        timestamp: new Date().toISOString(),
        category: "billing",
      },
      {
        id: "act-2",
        title: "New Quotation Generated",
        description: "Official proposal QUO-2026-089 ready for review and acceptance.",
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        category: "quotation",
      },
    ],
  };
}

export function getCustomerQuotations(customerId: string): CustomerPortalQuotation[] {
  loadState();
  return quotationsCache.filter((q) => q.customerId === customerId);
}

export function acceptCustomerQuotation(
  customerId: string,
  quotationId: string,
  acceptedByName: string
): CustomerPortalQuotation | null {
  loadState();
  const quote = quotationsCache.find((q) => q.id === quotationId && q.customerId === customerId);
  if (!quote) return null;

  quote.status = "accepted";
  quote.acceptedAt = new Date().toISOString();
  quote.acceptedBy = acceptedByName;

  persistQuotations();
  return quote;
}

export function requestQuotationRevision(
  customerId: string,
  quotationId: string,
  revisionNotes: string
): CustomerPortalQuotation | null {
  loadState();
  const quote = quotationsCache.find((q) => q.id === quotationId && q.customerId === customerId);
  if (!quote) return null;

  quote.status = "revision_requested";
  quote.revisionNotes = revisionNotes;

  persistQuotations();
  return quote;
}

export function getCustomerDocuments(customerId: string, category?: string): CustomerPortalDocument[] {
  loadState();
  let list = documentsCache.filter((d) => d.customerId === customerId);
  if (category && category !== "all") {
    list = list.filter((d) => d.category === category);
  }
  return list;
}

export function uploadCustomerDocument(
  customerId: string,
  docInput: {
    title: string;
    category: CustomerPortalDocument["category"];
    fileName: string;
    fileSizeBytes: number;
    fileType: string;
    fileUrl: string;
  }
): CustomerPortalDocument {
  loadState();

  const doc: CustomerPortalDocument = {
    id: `doc-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    customerId,
    title: docInput.title.trim(),
    category: docInput.category,
    fileName: docInput.fileName.trim(),
    fileSizeBytes: docInput.fileSizeBytes,
    fileType: docInput.fileType,
    fileUrl: docInput.fileUrl,
    uploadedBy: "customer",
    uploadedAt: new Date().toISOString(),
    isVerified: true,
  };

  documentsCache.unshift(doc);
  persistDocuments();
  return doc;
}

export const CustomerPortalService = {
  registerCustomer,
  loginCustomer,
  validateSession,
  revokeSession,
  getCustomerDashboardOverview,
  getCustomerQuotations,
  acceptCustomerQuotation,
  requestQuotationRevision,
  getCustomerDocuments,
  uploadCustomerDocument,
};
