/**
 * WATECH SOLUTIONS - UNIFIED THIRD-PARTY INTEGRATION HUB DOMAIN MODEL
 * Strictly typed interfaces for external providers, credentials security,
 * connection health, webhook verification, and event deduplication.
 */

export type IntegrationCategory =
  | "email"
  | "whatsapp"
  | "google"
  | "meta"
  | "crm"
  | "payment"
  | "webhook"
  | "automation";

export type ConnectionStatus = "connected" | "disconnected" | "error" | "degraded";

export interface IntegrationCredentialField {
  key: string;
  label: string;
  type: "text" | "password" | "textarea";
  required: boolean;
  maskedValue?: string; // Always masked on read (e.g. "whsec_****a9f")
  placeholder?: string;
  description?: string;
}

export interface IntegrationDefinition {
  id: string; // e.g. "whatsapp_cloud_api", "meta_marketing", "hbl_raast", "resend_email"
  name: string;
  category: IntegrationCategory;
  description: string;
  iconName: string;
  docsUrl?: string;
  requiredScopes: string[];
  fields: IntegrationCredentialField[];
  supportsWebhooks: boolean;
  webhookPath?: string;
  status: ConnectionStatus;
  lastSyncAt?: string;
  lastSuccessAt?: string;
  lastError?: string;
  isConfigured: boolean;
  metadata?: Record<string, string | number | boolean>;
}

export interface EncryptedCredentialVault {
  integrationId: string;
  iv: string; // Hex initialization vector
  authTag: string; // AES-GCM authentication tag
  ciphertext: string; // Encrypted JSON payload
  updatedAt: string;
  version: number;
}

export interface WebhookEventRecord {
  id: string; // deduplication key (e.g. idempotency header or provider event_id)
  providerId: string;
  eventType: string;
  receivedAt: string;
  signatureVerified: boolean;
  payload: Record<string, unknown>;
  processingStatus: "processed" | "failed" | "ignored" | "dead_letter";
  errorMessage?: string;
  retryCount: number;
}

export interface ProviderTestResult {
  success: boolean;
  latencyMs: number;
  message: string;
  details?: Record<string, unknown>;
}

export interface IntegrationProvider {
  id: string;
  name: string;
  category: IntegrationCategory;
  testConnection(credentials: Record<string, string>): Promise<ProviderTestResult>;
  verifyWebhookSignature?(rawBody: string, headers: Record<string, string>, secret: string): boolean;
  processWebhookPayload?(payload: Record<string, unknown>): Promise<{ success: boolean; eventType: string; data?: unknown }>;
}
