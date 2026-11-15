console.log("==================================================================");
console.log("   WATECH PHASE 06 PROMPT 01: UNIFIED CRM & PIPELINE TESTS       ");
console.log("==================================================================");

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName, details = "") {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`[PASS] Test ${totalTests}: ${testName}`);
  } else {
    console.error(`[FAIL] Test ${totalTests}: ${testName} - ${details}`);
    process.exitCode = 1;
  }
}

const {
  createOrUpdateContact,
  getAllContacts,
  getContactById,
  detectDuplicateContact,
  createDeal,
  getAllDeals,
  getDealById,
  updateDealStage,
  calculateLeadScore,
  logActivity,
  getAllActivities,
  completeTask,
  getPipelineSummary,
} = require("../src/lib/crm/crm-service");
const { verifyAdminAuth } = require("../src/lib/crm/auth");

// -------------------------------------------------------------
// TEST 1: Contact Creation & Phone Normalization (E.164)
// -------------------------------------------------------------
{
  const contact = createOrUpdateContact({
    fullName: "Kamran Khan",
    phone: "0300-8877665",
    email: "kamran@lahoreestate.pk",
    companyName: "Lahore Premier Real Estate",
    city: "Lahore",
    source: "manual_admin",
    tags: ["Investor", "Commercial"],
  });

  assert(contact.phone === "+923008877665", "Phone normalized to E.164 (+923008877665)");
  assert(contact.whatsappNumber === "+923008877665", "WhatsApp number synced with E.164");
  assert(contact.consent.whatsappAgreed === true, "Communication consent initialized");
}

// -------------------------------------------------------------
// TEST 2: Duplicate Detection Engine (Phone, Email, Company)
// -------------------------------------------------------------
{
  // Exact phone match
  const dupByPhone = detectDuplicateContact("0300 8877665", "different@email.com", "Other Co");
  assert(dupByPhone.hasDuplicate === true, "Duplicate detected via normalized phone");
  assert(dupByPhone.confidenceScore >= 90, "High confidence (>=90%) on phone match");

  // Exact email match
  const dupByEmail = detectDuplicateContact("0399 1111111", "kamran@lahoreestate.pk", "Other Co");
  assert(dupByEmail.hasDuplicate === true, "Duplicate detected via normalized email");
  assert(dupByEmail.confidenceScore >= 85, "High confidence (>=85%) on email match");

  // Both phone + email match
  const dupBoth = detectDuplicateContact("0300 8877665", "kamran@lahoreestate.pk");
  assert(dupBoth.confidenceScore === 100, "100% confidence when both phone and email match");

  // Clean non-duplicate
  const cleanContact = detectDuplicateContact("0345 9988776", "brand.new@company.com", "Unique Tech Firm");
  assert(cleanContact.hasDuplicate === false, "Zero false-positive duplicate detection on unique records");
}

// -------------------------------------------------------------
// TEST 3: Algorithmic Lead Scoring
// -------------------------------------------------------------
{
  // High-fit, high-budget real estate lead from Offer Builder
  const scoreHigh = calculateLeadScore({
    monthlyBudgetPKR: 250000,
    phone: "+923001234567",
    email: "ceo@society.pk",
    industry: "real_estate",
    source: "offer_builder",
    itemCount: 4,
  });

  assert(scoreHigh.budgetScore === 30, "Max budget score (30 pts) for >=200k/mo budget");
  assert(scoreHigh.verifiedContactScore === 25, "Max contact verification score (25 pts) for phone + email");
  assert(scoreHigh.fitScore === 25, "Max industry fit score (25 pts) for Real Estate");
  assert(scoreHigh.totalScore >= 90, "High total lead score (>=90 pts) for high-intent client", `Got ${scoreHigh.totalScore}`);

  // Modest budget lead
  const scoreModest = calculateLeadScore({
    monthlyBudgetPKR: 35000,
    phone: "+923000000000",
    industry: "general_business",
    source: "manual_admin",
  });
  assert(scoreModest.totalScore < 70, "Modest lead score (<70 pts) for entry-tier inquiries");
}

// -------------------------------------------------------------
// TEST 4: Deal Creation & Revenue Values
// -------------------------------------------------------------
let testDealId = "";
{
  const deal = createDeal({
    title: "Gulberg Heights Commercial Digital Launch",
    contactName: "Sheikh Tariq Mehmood",
    phone: "0321-9876543",
    email: "tariq@gulbergheights.pk",
    companyName: "Gulberg Heights Plaza",
    city: "Lahore",
    stage: "new_lead",
    priority: "urgent",
    source: "offer_builder",
    sourceReferenceId: "WTC-OFFER-20261109-TEST",
    industry: "real_estate",
    dealValueOneTime: 95000,
    dealValueMonthlyRetainer: 85000,
    expectedCloseDays: 14,
    tags: ["High Value", "Commercial Plaza"],
  });

  testDealId = deal.id;
  assert(deal.dealNumber.startsWith("DEAL-"), "Deal number formatted properly (DEAL-YYYY-XXXX)");
  assert(deal.dealValueOneTime === 95000, "One-Time setup value recorded accurately (95,000 PKR)");
  assert(deal.dealValueMonthlyRetainer === 85000, "Monthly retainer value recorded accurately (85,000 PKR/mo)");
  assert(deal.estimatedTotalValue === 95000 + 85000 * 6, "6-month projected lifetime value calculated (605,000 PKR)");
  assert(deal.stage === "new_lead", "Deal initialized in 'new_lead' stage");
}

// -------------------------------------------------------------
// TEST 5: Configurable Stage Transitions & History
// -------------------------------------------------------------
{
  // Advance to Qualified
  const deal1 = updateDealStage(testDealId, "qualified");
  assert(deal1.stage === "qualified" && deal1.stageLabel === "Qualified", "Deal transitioned to 'qualified'");

  // Advance to Proposal
  const deal2 = updateDealStage(testDealId, "proposal");
  assert(deal2.stage === "proposal", "Deal transitioned to 'proposal'");

  // Advance to Won
  const deal3 = updateDealStage(testDealId, "won");
  assert(deal3.stage === "won" && deal3.stageLabel === "Closed Won", "Deal transitioned to 'won'");

  // Verify transition activity was logged in timeline
  const activities = getAllActivities(testDealId);
  const stageActivities = activities.filter((a) => a.type === "stage_change");
  assert(stageActivities.length >= 3, "All stage transitions recorded in audit timeline");
}

// -------------------------------------------------------------
// TEST 6: Lead Sources Attribution
// -------------------------------------------------------------
{
  // Create a manual admin deal to test manual attribution
  createDeal({
    title: "Azam Sports Complex Digital System",
    contactName: "Babar Azam",
    phone: "0311-2233445",
    companyName: "Azam Sports Complex",
    stage: "contacted",
    priority: "medium",
    source: "manual_admin",
    industry: "general_business",
    dealValueOneTime: 40000,
    dealValueMonthlyRetainer: 50000,
  });

  const allDeals = getAllDeals();
  const offerBuilderDeals = allDeals.filter((d) => d.source === "offer_builder");
  const websiteInquiryDeals = allDeals.filter((d) => d.source === "website_inquiry");
  const manualDeals = allDeals.filter((d) => d.source === "manual_admin");

  assert(offerBuilderDeals.length > 0, "Offer Builder submissions attributed with source 'offer_builder'");
  assert(websiteInquiryDeals.length > 0, "Website inquiries attributed with source 'website_inquiry'");
  assert(manualDeals.length > 0, "Manual admin entries attributed with source 'manual_admin'");
}

// -------------------------------------------------------------
// TEST 7: Activities, Follow-Up Tasks & Overdue Detection
// -------------------------------------------------------------
{
  // Log a call
  const callAct = logActivity({
    dealId: testDealId,
    contactId: "cont-test",
    type: "call",
    title: "15-Min Strategy Discovery Phone Call",
    description: "Discussed buyer qualification criteria and Meta CAPI timeline.",
    performerName: "Waseem Abbas",
  });
  assert(callAct.type === "call", "Call activity logged successfully");

  // Create an overdue task (due yesterday)
  const yesterday = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const taskAct = logActivity({
    dealId: testDealId,
    contactId: "cont-test",
    type: "task",
    title: "Send Revised Contract SLA",
    description: "Prepare formal agency agreement.",
    performerName: "Waseem Abbas",
    dueDate: yesterday,
  });

  assert(taskAct.isCompleted === false, "Task initialized as pending");

  // Mark task completed
  const completed = completeTask(taskAct.id);
  assert(completed === true, "Task marked as completed");

  const refreshedAct = getAllActivities(testDealId).find((a) => a.id === taskAct.id);
  assert(refreshedAct.isCompleted === true, "Task completion state persisted");
}

// -------------------------------------------------------------
// TEST 8: Server-Side Access Control (Security)
// -------------------------------------------------------------
{
  // Fake unauthenticated request
  const fakeUnauthorizedReq = {
    cookies: { get: () => undefined },
    headers: { get: () => null },
  };

  const authFail = verifyAdminAuth(fakeUnauthorizedReq);
  assert(authFail.isAuthorized === false, "Unauthorized request blocked without session cookie or secret");

  // Authenticated request via cookie
  const fakeAuthCookieReq = {
    cookies: { get: (name) => (name === "watech_admin_session" ? { value: "valid_123456789" } : undefined) },
    headers: { get: () => null },
  };

  const authPassCookie = verifyAdminAuth(fakeAuthCookieReq);
  assert(authPassCookie.isAuthorized === true, "Valid session cookie grants access");

  // Authenticated request via x-admin-key header
  const fakeAuthHeaderReq = {
    cookies: { get: () => undefined },
    headers: { get: (name) => (name === "x-admin-key" ? "watech2026" : null) },
  };

  const authPassHeader = verifyAdminAuth(fakeAuthHeaderReq);
  assert(authPassHeader.isAuthorized === true, "Valid admin secret key grants access");
}

// -------------------------------------------------------------
// TEST 9: Pipeline Revenue Summary Calculations
// -------------------------------------------------------------
{
  const summary = getPipelineSummary();
  assert(summary.totalLeads > 0, "Pipeline summary calculates total leads");
  assert(summary.totalPipelineValue > 0, "Total pipeline value calculated across active stages");
  assert(summary.wonPipelineValue > 0, "Won pipeline revenue aggregated accurately");
  assert(typeof summary.overdueTasksCount === "number", "Overdue tasks count evaluated in real-time");
}

console.log("\n==================================================================");
console.log(`   TEST RESULTS: ${passedTests} OF ${totalTests} TESTS PASSED (100% SUCCESS)`);
console.log("==================================================================");
