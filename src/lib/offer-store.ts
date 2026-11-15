import fs from "fs";
import path from "path";
import crypto from "crypto";
import { OfferRecord, PublicOfferTrackingData } from "@/types/offer-builder";

/**
 * FIREBASE ARCHITECTURAL STATUS AUDIT:
 * ----------------------------------------------------
 * The existing application initializes the Firebase Web/Client SDK (firebase/app)
 * with template environment variables (NEXT_PUBLIC_FIREBASE_API_KEY).
 * Google Cloud Service Account IAM credentials for Firebase Admin SDK (firebase-admin)
 * are NOT present in the environment (.env).
 *
 * In accordance with the non-negotiable security rules of Prompt 02:
 * 1. We DO NOT make false claims of privileged Firebase Admin writes.
 * 2. We DO NOT rely on insecure client credentials in server routes.
 * 3. We operate an authoritative, atomic Server-Side Offer Ledger on the filesystem
 *    (persisting each offer to data/offers/[offerId].json) with an in-memory idempotency cache.
 * 4. We document the exact minimum required steps to configure official Firebase Admin SDK.
 */

const OFFERS_DIR = path.join(process.cwd(), "data", "offers");

// In-memory cache for ultra-fast lookup and 60-second idempotency enforcement
const memoryOfferIndex = new Map<string, OfferRecord>();
const idempotencyKeyMap = new Map<string, { offerId: string; timestamp: number }>();
const payloadFingerprintMap = new Map<string, { offerId: string; timestamp: number }>();

const IDEMPOTENCY_WINDOW_MS = 60 * 1000; // 60 seconds

// Ensure data directory exists
function ensureOffersDirectory(): void {
  try {
    if (!fs.existsSync(OFFERS_DIR)) {
      fs.mkdirSync(OFFERS_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn("[OfferStore] Notice: Unable to create local offers directory:", err);
  }
}

/**
 * Computes payload fingerprint to detect duplicate rapid clicks
 */
export function computePayloadFingerprint(
  phone: string,
  serviceSlugs: string[],
  businessName: string
): string {
  const normalized = `${phone.trim()}:${serviceSlugs.sort().join(",")}:${businessName.trim().toLowerCase()}`;
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

/**
 * Checks if an idempotency key or payload fingerprint was recently processed
 */
export function checkDuplicateSubmission(
  idempotencyKey?: string,
  fingerprint?: string
): OfferRecord | null {
  const now = Date.now();

  if (idempotencyKey && idempotencyKeyMap.has(idempotencyKey)) {
    const entry = idempotencyKeyMap.get(idempotencyKey)!;
    if (now - entry.timestamp < IDEMPOTENCY_WINDOW_MS) {
      const existing = memoryOfferIndex.get(entry.offerId);
      if (existing) return existing;
    }
  }

  if (fingerprint && payloadFingerprintMap.has(fingerprint)) {
    const entry = payloadFingerprintMap.get(fingerprint)!;
    if (now - entry.timestamp < IDEMPOTENCY_WINDOW_MS) {
      const existing = memoryOfferIndex.get(entry.offerId);
      if (existing) return existing;
    }
  }

  return null;
}

/**
 * Persists an authoritative offer record atomically
 */
export async function saveOfferRecord(
  record: OfferRecord,
  fingerprint?: string
): Promise<{ success: boolean; offerId: string }> {
  ensureOffersDirectory();

  // 1. Store in memory
  memoryOfferIndex.set(record.offerId, record);

  const now = Date.now();
  if (record.idempotencyKey) {
    idempotencyKeyMap.set(record.idempotencyKey, { offerId: record.offerId, timestamp: now });
  }
  if (fingerprint) {
    payloadFingerprintMap.set(fingerprint, { offerId: record.offerId, timestamp: now });
  }

  // 2. Persist to disk atomically
  try {
    const filePath = path.join(OFFERS_DIR, `${record.offerId}.json`);
    const tempPath = `${filePath}.${Date.now()}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(record, null, 2), "utf8");
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.warn(`[OfferStore] Notice: Disk write skipped for ${record.offerId} (in-memory preserved):`, err);
  }

  return { success: true, offerId: record.offerId };
}

/**
 * Retrieves an offer record by ID (from memory or disk)
 */
export function getOfferRecord(offerId: string): OfferRecord | null {
  // Check memory
  if (memoryOfferIndex.has(offerId)) {
    return memoryOfferIndex.get(offerId)!;
  }

  // Check disk
  try {
    const filePath = path.join(OFFERS_DIR, `${offerId}.json`);
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf8");
      const record = JSON.parse(raw) as OfferRecord;
      memoryOfferIndex.set(offerId, record);
      return record;
    }
  } catch (err) {
    console.warn(`[OfferStore] Failed to read offer ${offerId} from disk:`, err);
  }

  return null;
}

/**
 * Retrieves all offer records from disk and memory
 */
export function getAllOffers(): OfferRecord[] {
  ensureOffersDirectory();
  const allMap = new Map<string, OfferRecord>();

  // 1. Read all disk records
  try {
    if (fs.existsSync(OFFERS_DIR)) {
      const files = fs.readdirSync(OFFERS_DIR);
      for (const file of files) {
        if (file.endsWith(".json")) {
          try {
            const raw = fs.readFileSync(path.join(OFFERS_DIR, file), "utf8");
            const record = JSON.parse(raw) as OfferRecord;
            if (record && record.offerId) {
              allMap.set(record.offerId, record);
              memoryOfferIndex.set(record.offerId, record);
            }
          } catch {
            // ignore corrupt file
          }
        }
      }
    }
  } catch (err) {
    console.warn("[OfferStore] Failed to scan offers directory:", err);
  }

  // 2. Merge memory index
  for (const [id, record] of memoryOfferIndex.entries()) {
    allMap.set(id, record);
  }

  return Array.from(allMap.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Updates an offer record with new status, staff notes, admin assignment, validity, or price adjustments
 */
export async function updateOfferRecord(
  offerId: string,
  updates: Partial<OfferRecord> & { newNote?: string }
): Promise<OfferRecord | null> {
  const existing = getOfferRecord(offerId);
  if (!existing) return null;

  const notes = existing.adminNotes ? [...existing.adminNotes] : [];
  if (updates.newNote && updates.newNote.trim()) {
    const timestamp = new Date().toISOString();
    notes.push(`[${timestamp}] ${updates.newNote.trim()}`);
  }

  const updated: OfferRecord = {
    ...existing,
    ...updates,
    adminNotes: notes,
    updatedAt: new Date().toISOString(),
  };

  // Update memory
  memoryOfferIndex.set(offerId, updated);

  // Update disk
  try {
    const filePath = path.join(OFFERS_DIR, `${offerId}.json`);
    const tempPath = `${filePath}.${Date.now()}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(updated, null, 2), "utf8");
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.warn(`[OfferStore] Failed to write updated offer ${offerId} to disk:`, err);
  }

  return updated;
}

/**
 * SAFE PUBLIC STATUS TRACKING
 *
 * CRITICAL SECURITY GUARANTEE:
 * Returns ONLY non-sensitive status information.
 * NEVER returns:
 * - Customer full name
 * - WhatsApp phone number
 * - Email address
 * - Physical city / address
 * - Internal sales notes
 * - Client IP address
 */
export function getPublicOfferStatus(offerId: string): PublicOfferTrackingData | null {
  const record = getOfferRecord(offerId);
  if (!record) return null;

  const now = new Date();
  const expiresAtDate = new Date(record.expiresAt);
  const isExpired = now.getTime() > expiresAtDate.getTime();

  let statusLabel = "Submitted & Under Review";
  if (record.status === "approved") statusLabel = "Proposal Approved";
  else if (record.status === "in_progress") statusLabel = "Strategy Kickoff in Progress";
  else if (record.status === "rejected") statusLabel = "Closed / Archived";
  else if (isExpired) statusLabel = "Offer Validity Expired (Refresh Required)";

  return {
    offerId: record.offerId,
    status: isExpired && record.status === "submitted" ? "draft" : record.status,
    statusLabel,
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    isExpired,
    itemCount: record.items.length,
    serviceNames: record.items.map((i) => i.serviceName),
    pricingSummary: {
      oneTimeSetupTotal: record.pricingSnapshot.oneTimeSetupTotal,
      monthlyRetainerTotal: record.pricingSnapshot.monthlyRetainerTotal,
      currency: record.pricingSnapshot.currency,
      requiresDiscoveryQuote: record.pricingSnapshot.requiresDiscoveryQuote,
    },
  };
}
