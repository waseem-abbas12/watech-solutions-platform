import { getAllOffers, getOfferRecord, updateOfferRecord } from "../src/lib/offer-store";
import { SERVICE_CATEGORIES, SERVICES, PACKAGES, DEPENDENCY_RULES } from "../src/lib/catalogue-data";

async function runRegressionSuite() {
  console.log("=== RUNNING PROMPT 04 REGRESSION TEST SUITE ===");

  // 1. Verify Catalogue Data
  console.log("1. Catalogue Data Integrity:");
  console.log(`   - Categories count: ${SERVICE_CATEGORIES.length} (Expected: 11)`);
  console.log(`   - Services count: ${SERVICES.length} (Expected: 21)`);
  console.log(`   - Packages count: ${PACKAGES.length} (Expected: 5)`);
  console.log(`   - Dependency rules count: ${DEPENDENCY_RULES.length} (Expected: >= 6)`);

  if (SERVICE_CATEGORIES.length < 11 || SERVICES.length < 21 || PACKAGES.length < 5) {
    throw new Error("Catalogue integrity check failed!");
  }
  console.log("   [PASSED] Catalogue data structure verified.");

  // 2. Verify Offer Store & Admin Functions
  console.log("2. Offer Store & Admin Operations Desk:");
  const initialOffers = getAllOffers();
  console.log(`   - Existing offers count in ledger: ${initialOffers.length}`);
  if (initialOffers.length === 0) {
    throw new Error("Expected at least 1 persisted offer in store!");
  }

  const sampleOffer = initialOffers[0];
  console.log(`   - Testing update on offer: ${sampleOffer.offerId}`);
  const updated = await updateOfferRecord(sampleOffer.offerId, {
    status: "scope_confirmed",
    assignedAdmin: "Principal Architect",
    newNote: "Regression QA: Scope confirmed and reviewed.",
  });

  if (!updated || updated.status !== "scope_confirmed") {
    throw new Error("Failed to update offer status to 'scope_confirmed'!");
  }
  console.log(`   - Updated status: ${updated.status}`);
  console.log(`   - Notes count: ${updated.adminNotes?.length}`);
  console.log("   [PASSED] Offer Store & Status Workflow verified.");

  // 3. Verify Pass-Through Budget Classification
  console.log("3. Pass-Through Ad Spend Integrity:");
  const metaAds = SERVICES.find((s) => s.slug === "meta-ads");
  if (!metaAds?.thirdPartyPassThroughDescription?.includes("0% agency markup")) {
    throw new Error("Meta ads pass-through description missing non-revenue markup disclosure!");
  }
  console.log(`   - Meta Ads Pass-Through: "${metaAds.thirdPartyPassThroughDescription}"`);
  console.log("   [PASSED] Pass-Through Ad Spend strictly classified as non-agency revenue.");

  console.log("=== ALL PROMPT 04 REGRESSION TESTS PASSED! ===");
}

runRegressionSuite().catch((err) => {
  console.error("Test suite failed:", err);
  process.exit(1);
});
