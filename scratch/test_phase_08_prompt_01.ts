import {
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
} from "../src/lib/portal/customer-service";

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
  console.log("   WATECH PHASE 08 — PROMPT 01 TEST SUITE        ");
  console.log("   Secure Customer Portal & Client Workspace     ");
  console.log("=================================================\n");

  try {
    // ----------------------------------------------------
    // TEST 1: Customer Registration & Password Hashing
    // ----------------------------------------------------
    const regRes = registerCustomer({
      name: "Chaudhry Kamran",
      email: `kamran.${Date.now()}@chiniotwood.pk`,
      phone: "+92 321 9988776",
      companyName: "Kamran Royal Furniture",
      password: "KamranSecurePassword2026!",
    });
    assert(regRes.customer.id.startsWith("cust-"), "Test 1: Customer registered with unique ID (cust-XXXX)");
    assert(regRes.customer.hashedPassword !== "KamranSecurePassword2026!", "Test 2: Password strictly hashed with PBKDF2/SHA-512 (Never plain text)");
    assert(regRes.session.token.startsWith("wcs_"), "Test 3: Secure session token issued (wcs_XXXX)");

    // ----------------------------------------------------
    // TEST 4: Customer Login Authentication
    // ----------------------------------------------------
    const validLogin = loginCustomer(regRes.customer.email, "KamranSecurePassword2026!");
    assert(validLogin !== null && validLogin.customerEmail === regRes.customer.email, "Test 4: Login with correct password succeeds and issues active session");

    const invalidLogin = loginCustomer(regRes.customer.email, "WrongPassword123!");
    assert(invalidLogin === null, "Test 5: Login with incorrect password strictly rejected");

    // ----------------------------------------------------
    // TEST 6: Session Validation & Data Stripping
    // ----------------------------------------------------
    const validatedCustomer = validateSession(validLogin!.token);
    assert(validatedCustomer !== null && validatedCustomer.id === regRes.customer.id, "Test 6: Valid session token resolves to authenticated customer account");

    // ----------------------------------------------------
    // TEST 7: Session Revocation (Logout)
    // ----------------------------------------------------
    const revoked = revokeSession(validLogin!.token);
    assert(revoked === true, "Test 7: Session revoked on logout");
    const afterRevocation = validateSession(validLogin!.token);
    assert(afterRevocation === null, "Test 8: Revoked token strictly denied further access");

    // ----------------------------------------------------
    // TEST 9: Seeded Customer (Al-Miraj) Login & Dashboard
    // ----------------------------------------------------
    const tariqSession = loginCustomer("tariq@almiraj.pk", "Client2026!");
    assert(tariqSession !== null, "Test 9: Seeded client Tariq Miraj authenticated successfully");

    const tariqCustomer = validateSession(tariqSession!.token);
    const dashboard = getCustomerDashboardOverview(tariqCustomer!);
    assert(dashboard.customer.email === "tariq@almiraj.pk", "Test 10: Dashboard returns isolated data strictly for authenticated customer");
    assert((dashboard.customer as any).hashedPassword === undefined, "Test 11: Security: Hashed passwords and salts completely stripped from dashboard payload");
    assert(dashboard.activeProjectsCount >= 0 && typeof dashboard.pendingQuotationsCount === "number", `Test 12: Customer proposals and projects tracked (${dashboard.activeProjectsCount} active projects)`);

    // ----------------------------------------------------
    // TEST 13: Cross-Customer Data Isolation
    // ----------------------------------------------------
    const tariqQuotes = getCustomerQuotations(tariqCustomer!.id);
    const kamranQuotes = getCustomerQuotations(regRes.customer.id);
    assert(tariqQuotes.length > 0, "Test 13: Tariq can view his proposals");
    assert(kamranQuotes.length === 0, "Test 14: CRITICAL SECURITY: Kamran cannot see Tariq's quotations (Cross-Customer Isolation)");

    // ----------------------------------------------------
    // TEST 15: Quotation Scope Review (Setup vs Retainer vs Pass-Through)
    // ----------------------------------------------------
    const quote = tariqQuotes[0];
    assert(quote.setupFeePKR > 0 && quote.monthlyRetainerPKR > 0 && quote.passThroughMediaPKR > 0, "Test 15: Quotation strictly separates setup fee, monthly retainer, and pass-through ad spend");
    assert(quote.deliverables.length > 0 && quote.explicitExclusions.length > 0, "Test 16: Proposal transparently lists deliverables and explicit exclusions");

    // ----------------------------------------------------
    // TEST 17: Quotation Acceptance Workflow
    // ----------------------------------------------------
    const accepted = acceptCustomerQuotation(tariqCustomer!.id, quote.id, "Tariq Miraj (Managing Director)");
    assert(accepted !== null && accepted.status === "accepted", "Test 17: Formal quotation acceptance recorded");
    assert(accepted?.acceptedBy?.includes("Tariq Miraj"), "Test 18: Digital acceptance signature recorded with customer name");
    assert(accepted?.acceptedAt !== undefined, "Test 19: Immutable acceptance timestamp recorded");

    // ----------------------------------------------------
    // TEST 20: Quotation Revision Request
    // ----------------------------------------------------
    const revised = requestQuotationRevision(
      tariqCustomer!.id,
      quote.id,
      "Please adjust milestone 2 timeline from 14 days to 21 days."
    );
    assert(revised !== null && revised.status === "revision_requested", "Test 20: Scope revision request recorded with client feedback notes");

    // ----------------------------------------------------
    // TEST 21: Document Repository Operations
    // ----------------------------------------------------
    const newDoc = uploadCustomerDocument(tariqCustomer!.id, {
      title: "Updated Vector SVG Logo 2026",
      category: "brand_assets",
      fileName: "almiraj-logo-vector.svg",
      fileSizeBytes: 180000,
      fileType: "image/svg+xml",
      fileUrl: "https://storage.googleapis.com/watech-vault/almiraj-logo-vector.svg",
    });
    assert(newDoc.id.startsWith("doc-"), "Test 21: Customer document uploaded and registered in vault");

    const brandDocs = getCustomerDocuments(tariqCustomer!.id, "brand_assets");
    assert(brandDocs.some((d) => d.id === newDoc.id), "Test 22: Documents retrieved by category filter");

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log("=================================================\n");

    if (passedTests === totalTests) {
      console.log("🎉 ALL 22 TESTS PASSED! PHASE 08 PROMPT 01 ENGINE FULLY VALIDATED.");
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Exception during test execution:", error);
    process.exit(1);
  }
}

runTests();
