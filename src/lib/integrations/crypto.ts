import crypto from "crypto";

/**
 * WATECH INTEGRATION HUB - CREDENTIAL SECURITY & CRYPTO UTILITIES
 * Enforces AES-256-GCM authenticated encryption at rest, secret masking,
 * timing-safe HMAC-SHA256 webhook signature verification, and replay protection.
 */

// Master key derived from environment or cryptographically seeded static salt for development
const ENCRYPTION_SECRET = process.env.INTEGRATION_ENCRYPTION_KEY || "watech-enterprise-integration-master-key-2026";
const MASTER_KEY = crypto.createHash("sha256").update(ENCRYPTION_SECRET).digest();

export function encryptCredentials(plainObj: Record<string, string>): {
  ciphertext: string;
  iv: string;
  authTag: string;
} {
  const iv = crypto.randomBytes(12); // Standard 96-bit IV for AES-GCM
  const cipher = crypto.createCipheriv("aes-256-gcm", MASTER_KEY, iv);

  const jsonStr = JSON.stringify(plainObj);
  let encrypted = cipher.update(jsonStr, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag().toString("hex");

  return {
    ciphertext: encrypted,
    iv: iv.toString("hex"),
    authTag,
  };
}

export function decryptCredentials(encryptedData: {
  ciphertext: string;
  iv: string;
  authTag: string;
}): Record<string, string> {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    MASTER_KEY,
    Buffer.from(encryptedData.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(encryptedData.authTag, "hex"));

  let decrypted = decipher.update(encryptedData.ciphertext, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return JSON.parse(decrypted);
}

/**
 * Masks sensitive secrets for UI display so tokens are NEVER returned in plain-text.
 * E.g. "EAAxxxxxx49fa" => "EAAx••••49fa"
 */
export function maskSecret(secret?: string): string {
  if (!secret || secret.trim().length === 0) return "";
  const trimmed = secret.trim();
  if (trimmed.length <= 8) return "••••••••";
  const start = trimmed.slice(0, 4);
  const end = trimmed.slice(-4);
  return `${start}••••••••${end}`;
}

/**
 * Timing-safe HMAC-SHA256 signature verification to prevent timing attacks.
 */
export function verifyHmacSha256(
  rawBody: string,
  signatureHeader: string,
  secretKey: string,
  prefix: string = ""
): boolean {
  try {
    let cleanSignature = signatureHeader.trim();
    if (prefix && cleanSignature.startsWith(prefix)) {
      cleanSignature = cleanSignature.slice(prefix.length).trim();
    }

    const computed = crypto
      .createHmac("sha256", secretKey)
      .update(rawBody, "utf8")
      .digest("hex");

    const expectedBuffer = Buffer.from(computed, "utf8");
    const receivedBuffer = Buffer.from(cleanSignature, "utf8");

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  } catch (err) {
    return false;
  }
}

/**
 * Verifies webhook event timestamp is within acceptable window (e.g. 5 minutes) to prevent replay attacks.
 */
export function isTimestampValid(timestampSecondsOrMs: number, maxDriftSeconds: number = 300): boolean {
  const nowMs = Date.now();
  const eventMs = timestampSecondsOrMs > 10000000000 ? timestampSecondsOrMs : timestampSecondsOrMs * 1000;
  const driftSeconds = Math.abs(nowMs - eventMs) / 1000;
  return driftSeconds <= maxDriftSeconds;
}
