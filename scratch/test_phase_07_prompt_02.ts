import {
  getAllWorkflowDefinitions,
  triggerBusinessEvent,
  getAllExecutionJobs,
  getAllPendingApprovals,
  resolveApprovalGate,
} from "../src/lib/workflows/workflow-engine";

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
  console.log("   WATECH PHASE 07 — PROMPT 02 TEST SUITE        ");
  console.log("   Central Business Workflow Automation Engine   ");
  console.log("=================================================\n");

  try {
    // ----------------------------------------------------
    // TEST 1: Workflow Catalog & Definitions
    // ----------------------------------------------------
    const workflows = getAllWorkflowDefinitions();
    assert(Array.isArray(workflows) && workflows.length >= 6, `Test 1: Pre-registered 6 core business automations (A through F) loaded (${workflows.length} workflows)`);

    const wfA = workflows.find((w) => w.id === "wf-new-lead-pipeline");
    assert(wfA !== undefined && wfA.isEnabled, "Test 2: Workflow A (New Lead Pipeline) enabled");

    const wfC = workflows.find((w) => w.id === "wf-quotation-approval-gate");
    assert(wfC !== undefined && wfC.actions.some((a) => a.requiresHumanApproval), "Test 3: Workflow C contains strict Human Approval Gate");

    // ----------------------------------------------------
    // TEST 4: Workflow A Execution (New Lead -> CRM Deal + WhatsApp)
    // ----------------------------------------------------
    const leadPayload = {
      contactName: "Dr. Ayesha Siddiqui",
      companyName: "DHA Medical Complex",
      email: "ayesha@dhamedical.pk",
      phone: "+92 300 9876543",
      category: "performance_marketing",
      dealValuePKR: 350000,
    };

    const resA = await triggerBusinessEvent("lead.received", leadPayload);
    assert(resA.jobsTriggered.length > 0, "Test 4: Business event 'lead.received' successfully triggered active workflow");
    const jobA = resA.jobsTriggered[0];
    assert(jobA.status === "completed", `Test 5: Workflow A executed to completion (Status: ${jobA.status})`);
    assert(jobA.stepResults.length === 3, `Test 6: All 3 steps executed in Workflow A (${jobA.stepResults.length} steps)`);

    const crmStep = jobA.stepResults.find((s) => s.actionType === "create_crm_deal");
    assert(crmStep?.status === "success" && (crmStep.output?.dealId as string)?.startsWith("DEAL-"), "Test 7: CRM deal created and persisted with DEAL-YYYY-XXXX identifier");

    // ----------------------------------------------------
    // TEST 8: Workflow B Execution (Offer Builder Submission)
    // ----------------------------------------------------
    const offerPayload = {
      clientName: "Tariq Mehmood",
      companyName: "Al-Miraj Builders",
      offerId: "OFFER-2026-9901",
      totalPKR: 450000,
    };
    const resB = await triggerBusinessEvent("offer.submitted", offerPayload);
    assert(resB.jobsTriggered.length > 0 && resB.jobsTriggered[0].status === "completed", "Test 8: Workflow B executed offer triage and review task");

    // ----------------------------------------------------
    // TEST 9: Workflow C (Quotation Human Approval Gate)
    // ----------------------------------------------------
    const quotePayload = {
      clientName: "Zubair Khan",
      companyName: "Grand Chiniot Woodcraft",
      quotationNumber: "QUO-2026-089",
      totalAgreedValuePKR: 580000,
    };

    const resC = await triggerBusinessEvent("quotation.created", quotePayload);
    assert(resC.jobsTriggered.length > 0, "Test 9: 'quotation.created' triggered quotation workflow");
    const jobC = resC.jobsTriggered[0];
    assert(
      jobC.status === "awaiting_approval",
      `Test 10: CRITICAL SAFETY: High-impact commercial quotation paused at 'awaiting_approval' gate (Status: ${jobC.status})`
    );
    assert(jobC.approvalGate !== undefined, "Test 11: Approval gate record created with payload context");

    // Verify it appears in pending approvals
    const pendingApprovals = getAllPendingApprovals();
    const gateFound = pendingApprovals.find((g) => g.id === jobC.approvalGate?.id);
    assert(gateFound !== undefined, "Test 12: Approval gate visible in executive queue");

    // Test resolving gate with 'approved'
    const approvalRes = await resolveApprovalGate(
      gateFound!.id,
      "approved",
      "Waseem Abbas (Agency Principal)",
      "Commercial prices and SLA verified."
    );
    assert(approvalRes.success === true, "Test 13: Executive approval recorded successfully");
    assert(approvalRes.job?.status === "completed", `Test 14: Job resumed upon approval and completed remaining actions (Status: ${approvalRes.job?.status})`);

    // ----------------------------------------------------
    // TEST 15: Workflow C Rejection Safety Test
    // ----------------------------------------------------
    const badQuotePayload = {
      clientName: "Disapproved Deal",
      companyName: "Unverified Client",
      quotationNumber: "QUO-BAD-001",
      totalAgreedValuePKR: 100000,
    };
    const resC2 = await triggerBusinessEvent("quotation.created", badQuotePayload);
    const jobC2 = resC2.jobsTriggered[0];
    const gateToReject = jobC2.approvalGate;
    assert(gateToReject !== undefined, "Test 15: Second quotation entered approval gate");

    const rejectionRes = await resolveApprovalGate(
      gateToReject!.id,
      "rejected",
      "Waseem Abbas",
      "Unprofitable proposal terms. Rejected."
    );
    assert(rejectionRes.success === true && rejectionRes.job?.status === "rejected", "Test 16: Disapproved quotation halted with 'rejected' status and subsequent actions skipped");

    // ----------------------------------------------------
    // TEST 17: Workflow D (Client Onboarding Orchestration)
    // ----------------------------------------------------
    const wonDealPayload = {
      clientName: "Babar Azam",
      companyName: "Royal Palm Event Marquee",
      clientPhone: "+92 321 5556677",
      totalAgreedValuePKR: 620000,
      scopeSummary: "Grand Crystal Ballroom Meta Ads and CAPI CRM Pipeline",
    };

    const resD = await triggerBusinessEvent("quotation.approved", wonDealPayload);
    assert(resD.jobsTriggered.length > 0 && resD.jobsTriggered[0].status === "completed", "Test 17: Workflow D provisioned project workspace on won quotation");

    const projectStep = resD.jobsTriggered[0].stepResults.find((s) => s.actionType === "create_project");
    assert(
      (projectStep?.output?.projectNumber as string)?.startsWith("PRJ-"),
      `Test 18: Onboarding created valid project number: ${projectStep?.output?.projectNumber}`
    );

    // ----------------------------------------------------
    // TEST 19: Workflow E (Overdue Task Escalation)
    // ----------------------------------------------------
    const overduePayload = {
      taskId: "tsk-overdue-1",
      taskTitle: "Domain DNS TXT Verification",
      assignedTo: "Ali Raza",
    };
    const resE = await triggerBusinessEvent("task.overdue", overduePayload);
    assert(resE.jobsTriggered.length > 0 && resE.jobsTriggered[0].status === "completed", "Test 19: Workflow E escalated overdue delivery task");

    // ----------------------------------------------------
    // TEST 20: Idempotency & Deduplication Protection
    // ----------------------------------------------------
    const fixedKey = "idem-test-dedup-fixed-key-12345";
    const run1 = await triggerBusinessEvent("lead.received", leadPayload, fixedKey);
    assert(run1.jobsTriggered.length > 0, "Test 20: Initial event processed with idempotency key");

    const run2 = await triggerBusinessEvent("lead.received", leadPayload, fixedKey);
    assert(run2.message.includes("Duplicate idempotencyKey"), "Test 21: Duplicate event with same key idempotently ignored without re-execution");

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log("=================================================\n");

    if (passedTests === totalTests) {
      console.log("🎉 ALL 21 TESTS PASSED! PHASE 07 PROMPT 02 ENGINE FULLY VALIDATED.");
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Exception during test execution:", error);
    process.exit(1);
  }
}

runTests();
