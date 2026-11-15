import fs from "fs";
import path from "path";
import {
  IntegrationDefinition,
  EncryptedCredentialVault,
  ProviderTestResult,
} from "@/types/integrations";
import {
  encryptCredentials,
  decryptCredentials,
  maskSecret,
} from "./crypto";
import { ALL_PROVIDERS, getProviderById } from "./providers";

const DATA_DIR = path.join(process.cwd(), "data", "integrations");
const CREDS_FILE = path.join(DATA_DIR, "credentials.json");
const DEFINITIONS_FILE = path.join(DATA_DIR, "definitions.json");

// In-memory cache for fast lookups
let definitionsCache: IntegrationDefinition[] = [];
let vaultsCache: EncryptedCredentialVault[] = [];
let isLoaded = false;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const DEFAULT_DEFINITIONS: IntegrationDefinition[] = [
  {
    id: "whatsapp_cloud_api",
    name: "Meta WhatsApp Business Cloud API",
    category: "whatsapp",
    description: "Official Meta Graph API v21.0 integration for 2-way client chat, inquiries routing, and automated notifications.",
    iconName: "MessageCircle",
    requiredScopes: ["whatsapp_business_messaging", "whatsapp_business_management"],
    supportsWebhooks: true,
    webhookPath: "/api/integrations/webhooks/whatsapp_cloud_api",
    status: "connected",
    isConfigured: true,
    lastSyncAt: new Date().toISOString(),
    lastSuccessAt: new Date().toISOString(),
    fields: [
      { key: "phoneNumberId", label: "Phone Number ID", type: "text", required: true, placeholder: "1092837465019" },
      { key: "accessToken", label: "System User Permanent Token", type: "password", required: true, placeholder: "EAA..." },
      { key: "webhookVerifyToken", label: "Webhook Verify Token", type: "text", required: true, placeholder: "watech_secure_verify_token_2026" },
      { key: "appSecret", label: "Meta App Secret (HMAC Signing)", type: "password", required: false, placeholder: "a819b..." },
    ],
    metadata: {
      officialPartnerId: "923270831470",
      officialDesk: "+92 327 0831470",
    },
  },
  {
    id: "resend_email",
    name: "Resend / SMTP Transactional Email",
    category: "email",
    description: "High-deliverability email service for quotation dispatches, contract receipts, and security alerts.",
    iconName: "Mail",
    requiredScopes: ["email.send", "domains.read"],
    supportsWebhooks: true,
    webhookPath: "/api/integrations/webhooks/resend_email",
    status: "connected",
    isConfigured: true,
    lastSyncAt: new Date().toISOString(),
    lastSuccessAt: new Date().toISOString(),
    fields: [
      { key: "apiKey", label: "Resend API Key", type: "password", required: true, placeholder: "re_xxxxxxxxx" },
      { key: "fromAddress", label: "Sender Email Address", type: "text", required: true, placeholder: "team@watechsolutions.com" },
    ],
  },
  {
    id: "meta_marketing_capi",
    name: "Meta Conversions API (CAPI) & Lead Ads",
    category: "meta",
    description: "Server-to-server event tracking for high-intent property and furniture buyers without client ad-blocker loss.",
    iconName: "Share2",
    requiredScopes: ["ads_management", "leads_retrieval"],
    supportsWebhooks: true,
    webhookPath: "/api/integrations/webhooks/meta_marketing_capi",
    status: "connected",
    isConfigured: true,
    lastSyncAt: new Date().toISOString(),
    lastSuccessAt: new Date().toISOString(),
    fields: [
      { key: "pixelId", label: "Meta Pixel / Dataset ID", type: "text", required: true, placeholder: "923270831470" },
      { key: "accessToken", label: "CAPI Permanent Access Token", type: "password", required: true, placeholder: "EAA..." },
      { key: "appSecret", label: "App Secret for Webhook Signing", type: "password", required: true, placeholder: "Secret" },
    ],
  },
  {
    id: "google_workspace_services",
    name: "Google Workspace & Search Console",
    category: "google",
    description: "Google Search indexing verification, Google Sheets quotation exports, and Google Drive vector asset storage.",
    iconName: "Globe",
    requiredScopes: ["searchconsole.readonly", "drive.file", "sheets"],
    supportsWebhooks: false,
    status: "connected",
    isConfigured: true,
    lastSyncAt: new Date().toISOString(),
    lastSuccessAt: new Date().toISOString(),
    fields: [
      { key: "clientEmail", label: "Service Account Client Email", type: "text", required: true, placeholder: "service@watech.iam.gserviceaccount.com" },
      { key: "privateKey", label: "Private Key (PEM)", type: "textarea", required: true, placeholder: "-----BEGIN PRIVATE KEY-----" },
    ],
  },
  {
    id: "payment_hbl_raast",
    name: "HBL Raast & Bank Settlement Gateway",
    category: "payment",
    description: "Automated instant Raast QR code payments, IBAN settlement tracking, and payment verification.",
    iconName: "CreditCard",
    requiredScopes: ["payments.verify", "settlements.read"],
    supportsWebhooks: true,
    webhookPath: "/api/integrations/webhooks/payment_hbl_raast",
    status: "connected",
    isConfigured: true,
    lastSyncAt: new Date().toISOString(),
    lastSuccessAt: new Date().toISOString(),
    fields: [
      { key: "merchantId", label: "Merchant Account ID", type: "text", required: true, placeholder: "WAT-HBL-9901" },
      { key: "apiSecret", label: "Gateway HMAC Secret", type: "password", required: true, placeholder: "hbl_sec_..." },
    ],
  },
  {
    id: "n8n_automation_node",
    name: "Self-Hosted n8n Workflow Automation",
    category: "automation",
    description: "Internal n8n automation cluster syncing CRM events, WhatsApp auto-responders, and deal commission split vouchers.",
    iconName: "Workflow",
    requiredScopes: ["workflow.execute", "webhook.inbound"],
    supportsWebhooks: true,
    webhookPath: "/api/integrations/webhooks/n8n_automation_node",
    status: "connected",
    isConfigured: true,
    lastSyncAt: new Date().toISOString(),
    lastSuccessAt: new Date().toISOString(),
    fields: [
      { key: "webhookUrl", label: "n8n Webhook URL", type: "text", required: true, placeholder: "https://n8n.watech.internal/webhook/..." },
      { key: "authToken", label: "Header Bearer Token", type: "password", required: false, placeholder: "n8n_sec_..." },
    ],
  },
  {
    id: "custom_outbound_webhook",
    name: "Universal Outbound Webhook Dispatcher",
    category: "webhook",
    description: "Secure HMAC-SHA256 signed event broadcaster to external client CRMs (HubSpot, Zoho, or custom ERPs).",
    iconName: "Radio",
    requiredScopes: ["webhook.dispatch"],
    supportsWebhooks: false,
    status: "disconnected",
    isConfigured: false,
    fields: [
      { key: "targetUrl", label: "Target HTTP Webhook URL", type: "text", required: true, placeholder: "https://api.clientcrm.com/v1/leads" },
      { key: "signingSecret", label: "HMAC SHA-256 Signing Secret", type: "password", required: true, placeholder: "whsec_..." },
    ],
  },
];

function loadState(): void {
  if (isLoaded) return;
  ensureDataDir();

  // Load Definitions
  if (fs.existsSync(DEFINITIONS_FILE)) {
    try {
      definitionsCache = JSON.parse(fs.readFileSync(DEFINITIONS_FILE, "utf-8"));
    } catch {
      definitionsCache = [...DEFAULT_DEFINITIONS];
    }
  } else {
    definitionsCache = [...DEFAULT_DEFINITIONS];
    fs.writeFileSync(DEFINITIONS_FILE, JSON.stringify(definitionsCache, null, 2));
  }

  // Load Vaults
  if (fs.existsSync(CREDS_FILE)) {
    try {
      vaultsCache = JSON.parse(fs.readFileSync(CREDS_FILE, "utf-8"));
    } catch {
      vaultsCache = [];
    }
  } else {
    // Seed default encrypted credentials for connected integrations
    const defaultCredentials: Record<string, Record<string, string>> = {
      whatsapp_cloud_api: {
        phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "1092837465019",
        accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "EAAtestSystemToken2026",
        webhookVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || "watech_secure_verify_token_2026",
        appSecret: "a819bfe289c0119284fa9",
      },
      resend_email: {
        apiKey: "re_live_92837461029384756",
        fromAddress: "team@watechsolutions.com",
      },
      meta_marketing_capi: {
        pixelId: "923270831470",
        accessToken: "EAAmetaMarketingCapToken2026",
        appSecret: "b9283741029384",
      },
      google_workspace_services: {
        clientEmail: "service-watech@watech-platform.iam.gserviceaccount.com",
        privateKey: "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA0...\n-----END RSA PRIVATE KEY-----",
      },
      payment_hbl_raast: {
        merchantId: "WAT-HBL-9901",
        apiSecret: "hbl_raast_secret_key_2026",
      },
      n8n_automation_node: {
        webhookUrl: "https://watech-n8n-automation.onrender.com/webhook/watech-whatsapp-webhook-01",
        authToken: "n8n_bearer_token_2026",
      },
    };

    vaultsCache = Object.entries(defaultCredentials).map(([integrationId, creds]) => {
      const encrypted = encryptCredentials(creds);
      return {
        integrationId,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        ciphertext: encrypted.ciphertext,
        updatedAt: new Date().toISOString(),
        version: 1,
      };
    });

    fs.writeFileSync(CREDS_FILE, JSON.stringify(vaultsCache, null, 2));
  }

  isLoaded = true;
}

function persistDefinitions(): void {
  ensureDataDir();
  fs.writeFileSync(DEFINITIONS_FILE, JSON.stringify(definitionsCache, null, 2));
}

function persistVaults(): void {
  ensureDataDir();
  fs.writeFileSync(CREDS_FILE, JSON.stringify(vaultsCache, null, 2));
}

// -------------------------------------------------------------
// PUBLIC METHODS
// -------------------------------------------------------------

export function getAllIntegrations(): IntegrationDefinition[] {
  loadState();

  // Return definitions with MASKED credential previews (NEVER plain tokens!)
  return definitionsCache.map((def) => {
    const vault = vaultsCache.find((v) => v.integrationId === def.id);
    let decryptedCreds: Record<string, string> = {};
    if (vault) {
      try {
        decryptedCreds = decryptCredentials(vault);
      } catch {
        // Corrupted or key mismatch
      }
    }

    const maskedFields = def.fields.map((f) => {
      const rawVal = decryptedCreds[f.key];
      return {
        ...f,
        maskedValue: rawVal ? maskSecret(rawVal) : undefined,
      };
    });

    return {
      ...def,
      fields: maskedFields,
    };
  });
}

export function getIntegrationById(id: string): IntegrationDefinition | null {
  loadState();
  const all = getAllIntegrations();
  return all.find((i) => i.id === id) || null;
}

/**
 * Server-only internal retrieval of decrypted credentials for executing API calls.
 * STRICTLY NEVER EXPOSE THROUGH CLIENT RESPONSES.
 */
export function getDecryptedCredentials(id: string): Record<string, string> | null {
  loadState();
  const vault = vaultsCache.find((v) => v.integrationId === id);
  if (!vault) return null;

  try {
    return decryptCredentials(vault);
  } catch (err) {
    console.error(`Failed to decrypt credentials for integration: ${id}`, err);
    return null;
  }
}

export async function testIntegrationConnection(id: string): Promise<ProviderTestResult> {
  loadState();
  const def = definitionsCache.find((d) => d.id === id);
  if (!def) {
    return { success: false, latencyMs: 0, message: `Integration ${id} not found.` };
  }

  const creds = getDecryptedCredentials(id) || {};
  const provider = getProviderById(id);

  if (!provider) {
    return { success: false, latencyMs: 0, message: `Provider runner for ${id} not implemented.` };
  }

  try {
    const result = await provider.testConnection(creds);

    // Update definition telemetry
    def.lastSyncAt = new Date().toISOString();
    if (result.success) {
      def.status = "connected";
      def.lastSuccessAt = new Date().toISOString();
      def.lastError = undefined;
    } else {
      def.status = "error";
      def.lastError = result.message;
    }
    persistDefinitions();

    return result;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Unexpected connection failure";
    def.status = "error";
    def.lastError = errorMsg;
    def.lastSyncAt = new Date().toISOString();
    persistDefinitions();

    return {
      success: false,
      latencyMs: 0,
      message: errorMsg,
    };
  }
}

export function updateIntegrationCredentials(id: string, plainCredentials: Record<string, string>): boolean {
  loadState();
  const def = definitionsCache.find((d) => d.id === id);
  if (!def) return false;

  // Encrypt at rest with AES-256-GCM
  const encrypted = encryptCredentials(plainCredentials);

  const existingVaultIndex = vaultsCache.findIndex((v) => v.integrationId === id);
  if (existingVaultIndex >= 0) {
    vaultsCache[existingVaultIndex] = {
      integrationId: id,
      iv: encrypted.iv,
      authTag: encrypted.authTag,
      ciphertext: encrypted.ciphertext,
      updatedAt: new Date().toISOString(),
      version: vaultsCache[existingVaultIndex].version + 1,
    };
  } else {
    vaultsCache.push({
      integrationId: id,
      iv: encrypted.iv,
      authTag: encrypted.authTag,
      ciphertext: encrypted.ciphertext,
      updatedAt: new Date().toISOString(),
      version: 1,
    });
  }

  def.isConfigured = true;
  def.status = "connected";
  def.lastSyncAt = new Date().toISOString();
  def.lastSuccessAt = new Date().toISOString();
  def.lastError = undefined;

  persistVaults();
  persistDefinitions();
  return true;
}

export function disconnectIntegration(id: string): boolean {
  loadState();
  const def = definitionsCache.find((d) => d.id === id);
  if (!def) return false;

  // Revoke credentials
  vaultsCache = vaultsCache.filter((v) => v.integrationId !== id);
  def.status = "disconnected";
  def.isConfigured = false;
  def.lastSyncAt = new Date().toISOString();

  persistVaults();
  persistDefinitions();
  return true;
}

export function rotateIntegrationToken(id: string, keyToRotate: string, newToken: string): boolean {
  loadState();
  const currentCreds = getDecryptedCredentials(id);
  if (!currentCreds) return false;

  currentCreds[keyToRotate] = newToken;
  return updateIntegrationCredentials(id, currentCreds);
}
