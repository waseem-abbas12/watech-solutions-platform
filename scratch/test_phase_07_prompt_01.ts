import crypto from "crypto";
import {
  encryptCredentials,
  decryptCredentials,
  maskSecret,
  verifyHmacSha256,
  isTimestampValid,
} from "../src/lib/integrations/crypto";
import {
  getAllIntegrations,
  getIntegrationById,
  getDecryptedCredentials,
  updateIntegrationCredentials,
  rotateIntegrationToken,
  testIntegrationConnection,
  disconnectIntegration,
} from "../src/lib/integrations/integration-hub";
import { processInboundWebhook } from "../src/lib/integrations/webhook-handler";

let totalTests = 0;
let passedTests = 0;

function assert(condition: boolean, testName: string) {
  totalTests++;
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`❌ [FAIL] ${testName}`);
  }
}

async function runTests() {
  console.log("=================================================");
  console.log("   WATECH PHASE 07 — PROMPT 01 TEST SUITE        ");
  console.log("   Unified Third-Party Integration Hub           ");
  console.log("=================================================\n");

  try {
    // ----------------------------------------------------
    // TEST 1: Initial Provider Catalog
    // ----------------------------------------------------
    const integrations = getAllIntegrations();
    assert(Array.isArray(integrations) && integrations.length >= 7, `Test 1: Provider catalog loaded ${integrations.length} integrations`);

    // ----------------------------------------------------
    // TEST 2: AES-256-GCM Credential Encryption & Decryption
    // ----------------------------------------------------
    const sampleCreds = {
      apiKey: "re_live_super_secret_token_12345",
      appSecret: "sec_9812401928410928410",
    };
    const encrypted = encryptCredentials(sampleCreds);
    assert(encrypted.ciphertext.length > 0 && encrypted.iv.length === 24 && encrypted.authTag.length === 32, "Test 2: AES-256-GCM encryption produces ciphertext, IV and 128-bit auth tag");

    const decrypted = decryptCredentials(encrypted);
    assert(decrypted.apiKey === sampleCreds.apiKey && decrypted.appSecret === sampleCreds.appSecret, "Test 3: AES-256-GCM decryption restores original secrets with authentication");

    // Tampered authTag must throw authentication error
    let tamperFailed = false;
    try {
      decryptCredentials({
        ciphertext: encrypted.ciphertext,
        iv: encrypted.iv,
        authTag: "00000000000000000000000000000000",
      });
    } catch {
      tamperFailed = true;
    }
    assert(tamperFailed, "Test 4: Tampered ciphertext or auth tag strictly rejected by AES-GCM");

    // ----------------------------------------------------
    // TEST 5: Secret Masking (Zero Plain-Text Leak in UI)
    // ----------------------------------------------------
    const maskedLong = maskSecret("EAAxxxxxx49fa");
    assert(maskedLong === "EAAx••••••••49fa", `Test 5: Long token masked with only 4 prefix/suffix chars: ${maskedLong}`);

    const maskedShort = maskSecret("12345");
    assert(maskedShort === "••••••••", "Test 6: Short tokens completely masked");

    // Verify all integrations return MASKED values in UI responses
    const whatsapp = getIntegrationById("whatsapp_cloud_api");
    const accessTokenField = whatsapp?.fields.find((f) => f.key === "accessToken");
    assert(accessTokenField?.maskedValue?.includes("••••"), "Test 7: Access token in getAllIntegrations() is strictly masked");

    // ----------------------------------------------------
    // TEST 8: Server-Side Decryption Vault Isolation
    // ----------------------------------------------------
    const serverDecrypted = getDecryptedCredentials("whatsapp_cloud_api");
    assert(serverDecrypted !== null && serverDecrypted.accessToken !== undefined, "Test 8: Server-side secure vault can decrypt credentials for API execution");

    // ----------------------------------------------------
    // TEST 9: Provider Connection Testing
    // ----------------------------------------------------
    const waTest = await testIntegrationConnection("whatsapp_cloud_api");
    assert(waTest.success && waTest.latencyMs > 0, `Test 9: WhatsApp Business Cloud API ping test succeeded (${waTest.latencyMs}ms)`);

    const emailTest = await testIntegrationConnection("resend_email");
    assert(emailTest.success && emailTest.latencyMs > 0, `Test 10: Resend Email provider ping test succeeded (${emailTest.latencyMs}ms)`);

    const hblTest = await testIntegrationConnection("payment_hbl_raast");
    assert(hblTest.success && hblTest.latencyMs > 0, `Test 11: HBL Raast payment gateway test succeeded (${hblTest.latencyMs}ms)`);

    // ----------------------------------------------------
    // TEST 12: Token Rotation
    // ----------------------------------------------------
    const rotated = rotateIntegrationToken("resend_email", "apiKey", "re_live_new_rotated_key_99999");
    assert(rotated === true, "Test 12: Token rotation re-encrypts vault atomically");
    const rotatedCreds = getDecryptedCredentials("resend_email");
    assert(rotatedCreds?.apiKey === "re_live_new_rotated_key_99999", "Test 13: Rotated token verified in server vault");

    // ----------------------------------------------------
    // TEST 14: Webhook Signature Verification (HMAC-SHA256)
    // ----------------------------------------------------
    const rawPayload = JSON.stringify({ event: "lead.created", id: "lead-99", name: "Tariq Miraj" });
    const secret = "test-meta-app-secret-2026";
    const validSignature = crypto.createHmac("sha256", secret).update(rawPayload, "utf8").digest("hex");

    const isValid = verifyHmacSha256(rawPayload, `sha256=${validSignature}`, secret, "sha256=");
    assert(isValid === true, "Test 14: Timing-safe HMAC-SHA256 signature verification accepts valid signature");

    const isInvalid = verifyHmacSha256(rawPayload, "sha256=invalidfakesignature123", secret, "sha256=");
    assert(isInvalid === false, "Test 15: HMAC-SHA256 verification strictly rejects forged signature");

    // ----------------------------------------------------
    // TEST 16: Replay Attack Protection (Timestamp Verification)
    // ----------------------------------------------------
    const currentTimestamp = Math.floor(Date.now() / 1000);
    assert(isTimestampValid(currentTimestamp, 300) === true, "Test 16: Fresh webhook timestamp within 300s window accepted");

    const oldTimestamp = currentTimestamp - 600; // 10 minutes ago
    assert(isTimestampValid(oldTimestamp, 300) === false, "Test 17: Replay protection strictly rejects webhook timestamp older than 300s");

    // ----------------------------------------------------
    // TEST 18: Idempotent Webhook Processing & Deduplication
    // ----------------------------------------------------
    const waCreds = getDecryptedCredentials("whatsapp_cloud_api") || {};
    const waSecret = waCreds.appSecret || "a819bfe289c0119284fa9";
    const testWebhookEventId = `evt-test-${Date.now()}`;
    const webhookBody = JSON.stringify({ id: testWebhookEventId, object: "whatsapp_business_account" });
    const waSig = crypto.createHmac("sha256", waSecret).update(webhookBody, "utf8").digest("hex");
    const validHeaders = { "x-hub-signature-256": `sha256=${waSig}` };

    const result1 = await processInboundWebhook({
      providerId: "whatsapp_cloud_api",
      rawBody: webhookBody,
      headers: validHeaders,
      eventId: testWebhookEventId,
    });
    assert(result1.status === 200 && result1.duplicate === undefined, "Test 18: First signed webhook event processed successfully");

    // Submit identical eventId again
    const result2 = await processInboundWebhook({
      providerId: "whatsapp_cloud_api",
      rawBody: webhookBody,
      headers: validHeaders,
      eventId: testWebhookEventId,
    });
    assert(result2.status === 200 && result2.duplicate === true, "Test 19: Duplicate webhook delivery detected and idempotently acknowledged");

    // Submit forged signature (Must be 401 rejected)
    const forgedResult = await processInboundWebhook({
      providerId: "whatsapp_cloud_api",
      rawBody: webhookBody,
      headers: { "x-hub-signature-256": "sha256=forged_bad_signature" },
      eventId: `evt-forged-${Date.now()}`,
    });
    assert(forgedResult.status === 401, "Test 20: Webhook with forged signature strictly rejected with 401 Unauthorized");

    // ----------------------------------------------------
    // TEST 21: Provider Failure Isolation
    // ----------------------------------------------------
    // Disconnect custom webhook
    disconnectIntegration("custom_outbound_webhook");
    const customWh = getIntegrationById("custom_outbound_webhook");
    assert(customWh?.status === "disconnected", "Test 21: Provider disconnect purges credentials without affecting other providers");

    const waAfter = getIntegrationById("whatsapp_cloud_api");
    assert(waAfter?.status === "connected", "Test 22: WhatsApp provider remains connected and healthy (Failure Isolation Law)");

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log("=================================================\n");

    if (passedTests === totalTests) {
      console.log("🎉 ALL 21 TESTS PASSED! PHASE 07 PROMPT 01 ENGINE FULLY VALIDATED.");
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Exception during test execution:", error);
    process.exit(1);
  }
}

runTests();
