import { getRevenueOperationsSummary } from "../src/lib/revops/revops-service";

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

function runTests() {
  console.log("=================================================");
  console.log("   WATECH PHASE 06 — PROMPT 03 TEST SUITE        ");
  console.log("   Revenue Operations & Financial Intelligence   ");
  console.log("=================================================\n");

  try {
    const revops = getRevenueOperationsSummary();
    const { summary, sectors, cashFlow, clientLTV, forecasts } = revops;

    // ----------------------------------------------------
    // TEST 1: Summary Payload Structure
    // ----------------------------------------------------
    assert(summary !== null && typeof summary === "object", "Test 1: Revenue operations summary payload loaded");
    assert(summary.grossContractValuePKR > 0, `Test 2: Gross contract value positive (PKR ${summary.grossContractValuePKR})`);
    assert(summary.totalDealsCount > 0, `Test 3: Active deals/projects tracked in revenue engine (${summary.totalDealsCount})`);

    // ----------------------------------------------------
    // TEST 4: Strict Separation of Third-Party Media Spend
    // ----------------------------------------------------
    assert(
      summary.netAgencyRevenuePKR === summary.grossContractValuePKR - summary.passThroughMediaBudgetPKR,
      "Test 4: CRITICAL ACCOUNTING: Net agency revenue strictly separates third-party ad pass-throughs"
    );
    assert(summary.passThroughMediaBudgetPKR >= 0, "Test 5: Pass-through ad budget non-negative");

    // ----------------------------------------------------
    // TEST 6: Realized Cash vs Accounts Receivable & Backlog Conservation
    // ----------------------------------------------------
    const milestoneTotal = summary.realizedCashPKR + summary.outstandingARPKR + summary.unbilledBacklogPKR;
    assert(
      milestoneTotal === summary.grossContractValuePKR,
      `Test 6: Cash conservation law: Realized (${summary.realizedCashPKR}) + AR (${summary.outstandingARPKR}) + Backlog (${summary.unbilledBacklogPKR}) == Gross (${summary.grossContractValuePKR})`
    );

    // ----------------------------------------------------
    // TEST 7: Cash Realization Rate
    // ----------------------------------------------------
    const calculatedRate = Math.round((summary.realizedCashPKR / summary.grossContractValuePKR) * 100);
    assert(summary.cashRealizationRate === calculatedRate, `Test 7: Cash realization rate accurately computed (${summary.cashRealizationRate}%)`);

    // ----------------------------------------------------
    // TEST 8: MRR & ARR Run-Rate Calculation
    // ----------------------------------------------------
    assert(summary.arrPKR === summary.mrrPKR * 12, `Test 8: Annualized run-rate (ARR: ${summary.arrPKR}) equals MRR * 12 (MRR: ${summary.mrrPKR})`);

    // ----------------------------------------------------
    // TEST 9: Sector Revenue Distribution
    // ----------------------------------------------------
    assert(Array.isArray(sectors) && sectors.length === 4, "Test 9: 4 core ecosystem sectors represented (Real Estate, Furniture, Events, Digital Tech)");
    const sectorSum = sectors.reduce((sum, s) => sum + s.revenuePKR, 0);
    assert(sectorSum === summary.grossContractValuePKR, `Test 10: Sector revenue sum matches gross contract value (Sum: ${sectorSum} == Gross: ${summary.grossContractValuePKR})`);

    // ----------------------------------------------------
    // TEST 11: Granular Cash Flow Ledger
    // ----------------------------------------------------
    assert(Array.isArray(cashFlow) && cashFlow.length > 0, "Test 11: Cash flow ledger generated with granular milestone items");
    const realizedInLedger = cashFlow
      .filter((cf) => cf.status === "realized")
      .reduce((sum, cf) => sum + cf.amountPKR, 0);
    assert(realizedInLedger === summary.realizedCashPKR, `Test 12: Ledger realized cash (${realizedInLedger}) matches summary realizedCashPKR (${summary.realizedCashPKR})`);

    const invoicedInLedger = cashFlow
      .filter((cf) => cf.status === "invoiced")
      .reduce((sum, cf) => sum + cf.amountPKR, 0);
    assert(invoicedInLedger === summary.outstandingARPKR, `Test 13: Ledger invoiced AR (${invoicedInLedger}) matches summary outstandingARPKR (${summary.outstandingARPKR})`);

    // ----------------------------------------------------
    // TEST 14: Client Lifetime Value (LTV) Leaderboard
    // ----------------------------------------------------
    assert(Array.isArray(clientLTV) && clientLTV.length > 0, "Test 14: Client LTV leaderboard generated");
    
    // Check sorting order (descending by total contracted)
    let isSorted = true;
    for (let i = 0; i < clientLTV.length - 1; i++) {
      if (clientLTV[i].totalContractedPKR < clientLTV[i + 1].totalContractedPKR) {
        isSorted = false;
        break;
      }
    }
    assert(isSorted, "Test 15: Client LTV leaderboard sorted descending by total contracted revenue");

    // Check tiering logic
    let tierCheck = true;
    for (const c of clientLTV) {
      if (c.totalContractedPKR >= 1000000 && !c.tier.includes("VIP")) tierCheck = false;
      if (c.totalContractedPKR >= 500000 && c.totalContractedPKR < 1000000 && !c.tier.includes("Growth")) tierCheck = false;
      if (c.totalContractedPKR < 500000 && !c.tier.includes("Standard")) tierCheck = false;
    }
    assert(tierCheck, "Test 16: Client LTV tiering logic (VIP >= 1M, Growth >= 500k, Standard < 500k) validated");

    // ----------------------------------------------------
    // TEST 17: Multi-Quarter Forecasting
    // ----------------------------------------------------
    assert(Array.isArray(forecasts) && forecasts.length === 3, "Test 17: 3-period forward-looking revenue forecasts generated");
    assert(forecasts[0].periodLabel.includes("Q4 2026"), "Test 18: Forecast Q4 2026 starts from current quarter");
    assert(forecasts[0].realizedRevenuePKR === summary.realizedCashPKR, "Test 19: Current quarter realized matches confirmed cash");
    assert(forecasts[1].projectedRevenuePKR > forecasts[0].projectedRevenuePKR, "Test 20: Q1 2027 incorporates expansion and recurring retainer compounding");

    console.log("\n=================================================");
    console.log(`   TEST RESULTS: ${passedTests}/${totalTests} TESTS PASSED`);
    console.log("=================================================\n");

    if (passedTests === totalTests) {
      console.log("🎉 ALL 20 TESTS PASSED! PHASE 06 PROMPT 03 ENGINE FULLY VALIDATED.");
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error("❌ Exception during test execution:", error);
    process.exit(1);
  }
}

runTests();
