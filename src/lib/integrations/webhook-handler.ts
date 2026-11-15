import fs from "fs";
import path from "path";
import { WebhookEventRecord } from "@/types/integrations";
import { isTimestampValid } from "./crypto";
import { getProviderById } from "./providers";
import { getDecryptedCredentials } from "./integration-hub";

const DATA_DIR = path.join(process.cwd(), "data", "integrations");
const EVENTS_FILE = path.join(DATA_DIR, "webhook-events.json");

let eventsCache: WebhookEventRecord[] = [];
let isLoaded = false;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadEvents(): void {
  if (isLoaded) return;
  ensureDataDir();
  if (fs.existsSync(EVENTS_FILE)) {
    try {
      eventsCache = JSON.parse(fs.readFileSync(EVENTS_FILE, "utf-8"));
    } catch {
      eventsCache = [];
    }
  } else {
    eventsCache = [];
  }
  isLoaded = true;
}

function persistEvents(): void {
  ensureDataDir();
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(eventsCache.slice(0, 100), null, 2));
}

export async function processInboundWebhook(params: {
  providerId: string;
  rawBody: string;
  headers: Record<string, string>;
  eventId?: string;
  timestamp?: number;
}): Promise<{
  status: 200 | 400 | 401 | 409 | 500;
  message: string;
  duplicate?: boolean;
  eventRecord?: WebhookEventRecord;
}> {
  loadEvents();

  const { providerId, rawBody, headers, timestamp } = params;
  const provider = getProviderById(providerId);

  if (!provider) {
    return { status: 400, message: `Unknown provider: ${providerId}` };
  }

  // 1. Replay Protection: Check timestamp if provided
  if (timestamp && !isTimestampValid(timestamp, 300)) {
    return { status: 400, message: "Webhook event rejected: Timestamp expired (Replay protection)." };
  }

  // 2. Cryptographic Signature Verification
  const credentials = getDecryptedCredentials(providerId) || {};
  const secretKey = credentials.appSecret || credentials.signingSecret || credentials.apiSecret || "test-secret";

  if (provider.verifyWebhookSignature) {
    const isValid = provider.verifyWebhookSignature(rawBody, headers, secretKey);
    if (!isValid) {
      return { status: 401, message: "Webhook signature verification failed. Invalid HMAC signature." };
    }
  }

  // 3. Idempotency & Deduplication
  let payload: Record<string, unknown> = {};
  try {
    payload = JSON.parse(rawBody);
  } catch {
    payload = { raw: rawBody };
  }

  const generatedEventId =
    params.eventId ||
    (payload.id as string) ||
    headers["x-event-id"] ||
    headers["x-request-id"] ||
    `evt-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const existing = eventsCache.find((e) => e.id === generatedEventId);
  if (existing) {
    return {
      status: 200,
      message: "Duplicate webhook event detected and acknowledged idempotently.",
      duplicate: true,
      eventRecord: existing,
    };
  }

  // 4. Provider Processing
  const eventRecord: WebhookEventRecord = {
    id: generatedEventId,
    providerId,
    eventType: (payload.object as string) || (payload.type as string) || "webhook.received",
    receivedAt: new Date().toISOString(),
    signatureVerified: true,
    payload,
    processingStatus: "processed",
    retryCount: 0,
  };

  try {
    if (provider.processWebhookPayload) {
      const result = await provider.processWebhookPayload(payload);
      eventRecord.eventType = result.eventType;
    }
    eventsCache.unshift(eventRecord);
    persistEvents();

    return {
      status: 200,
      message: "Webhook processed successfully.",
      eventRecord,
    };
  } catch (err: unknown) {
    eventRecord.processingStatus = "failed";
    eventRecord.errorMessage = err instanceof Error ? err.message : "Processing error";
    eventsCache.unshift(eventRecord);
    persistEvents();

    return {
      status: 500,
      message: `Webhook processing error: ${eventRecord.errorMessage}`,
      eventRecord,
    };
  }
}

export function getWebhookEventHistory(providerId?: string): WebhookEventRecord[] {
  loadEvents();
  if (providerId) {
    return eventsCache.filter((e) => e.providerId === providerId);
  }
  return [...eventsCache];
}
