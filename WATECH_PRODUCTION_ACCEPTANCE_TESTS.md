# WATECH PRODUCTION ACCEPTANCE TESTING MATRIX
## End-to-End Test Specifications, Edge Case Scenarios & Production Readiness Criteria
**Document ID:** `WATECH_PRODUCTION_ACCEPTANCE_TESTS.md`  
**Version:** 1.0 — Validation & Quality Assurance Phase  
**Auditing Council:** QA Lead, Principal Software Architect, Commercial Operations Strategist.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Testing Matrix & Acceptance Criteria (Zero Code Modified).

---

## 1. QUALITY ASSURANCE & ACCEPTANCE GOVERNANCE

Every test case in this matrix specifies strict criteria required for sign-off prior to any future production code deployment.

---

## 2. COMPREHENSIVE TEST SUITE MATRIX

| Test ID | Category | Initial State | Input Action | Expected Behavior | Expected Output | Failure Condition | Severity |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-PRC-001** | Pricing Engine | Builder in Blank Canvas state | Select `Meta CAPI Setup` | Calculates One-Time Setup bucket; Monthly Retainer remains PKR 0 | One-Time: PKR 45,000; Monthly: PKR 0 | Shows recurring fee or uncalculated NaN | `CRITICAL` |
| **TC-PRC-002** | Pricing Engine | Ready-Made Package loaded | Uncheck 1 optional add-on | Recalculates total immediately; retains core bundle discount | Total decreases by exact add-on amount | Entire package price resets or crashes | `HIGH` |
| **TC-PRC-003** | Pricing Engine | Enterprise Software selected | Add `Custom Web App (K.1)` | Sets price line item to Custom Quote Required | Badge: `[CUSTOM QUOTE REQUIRED]` | Shows arbitrary static fee without discovery | `CRITICAL` |
| **TC-DEP-001** | Dependency | Builder has zero services | Select `Meta Ads (E.1)` | Triggers Rule 1 advisory asking for landing page URL | Advisory modal rendered; offers 1-click landing page add | Silent pass without asking for destination URL | `HIGH` |
| **TC-DEP-002** | Dependency | CRM Setup selected | Customer clicks "Already have CRM" | Automatically swaps service to Webhook & API integration | Scope adjusted; reduced setup fee applied | Charges client full fee for new CRM installation | `HIGH` |
| **TC-EDG-001** | Edge Case | 3 items selected in builder | Customer clicks browser Back button | State preserved via Reducer + LocalStorage cache | 3 items remain checked with options intact | Cart resets to 0 items (Data loss) | `BLOCKER` |
| **TC-EDG-002** | Edge Case | Form filled with phone `03270831470` | Customer clicks "Submit" | Sanitizer converts to international E.164 `+923270831470` | Firestore document created with clean E.164 | Rejection or broken WhatsApp link | `HIGH` |
| **TC-EDG-003** | Edge Case | Fast double-click on Submit | Taps Submit button twice within 200ms | Idempotency key locks execution; prevents double document write | 1 single Firestore document created | 2 duplicate records created in Firestore | `HIGH` |
| **TC-SEC-001** | Security | Malicious client tampers payload | Sends manipulated JSON with `oneTimeTotal: 10` | Server action discards client price; recalculates from DB | Server stores authoritative database price | Client-tampered price accepted into database | `BLOCKER` |
| **TC-MOB-001** | Mobile UX | Mobile viewport (390px width) | Scroll down 3 service categories | Sticky bottom drawer remains visible and operable | Thumb-accessible drawer displaying running price | Drawer covers selection cards or breaks off-screen | `HIGH` |
| **TC-DIA-001** | Diagnostic | Step 1 of 'Help Me Choose' | Complete all 5 quiz steps in 60s | Matches correct package based on Step 3 bottleneck | Displays recommendation card with 'Why' explanation | Irrelevant package or infinite quiz loop | `HIGH` |

---

## 3. PRODUCTION READINESS ASSESSMENT CRITERIA

Before any frontend code for Master Prompts 03A/03B/03C is pushed to production, the engineering team must satisfy these **7 Gatekeeper Conditions**:

1. **Gate 1 (Zero Data Loss on Mobile):** Browser refresh, tab switching, and back-button navigation must maintain 100% of user selections without error.
2. **Gate 2 (100% Server-Side Price Verification):** Zero client-side price trust. All final quotations must be calculated on the server.
3. **Gate 3 (Pass-Through Cost Disclosure):** Every ad campaign and WhatsApp bot proposal must prominently feature the Third-Party Vendor Cost Disclosure clause.
4. **Gate 4 (Brand Palette Purity):** Zero new hex colors or external design themes. All UI elements must strictly adhere to the 60–30–10 distribution using WATECH’s existing Slate/Electric Blue/Emerald Green/Amber tokens.
5. **Gate 5 (Founder Presence Unbroken):** All submission flows must clearly connect to CEO Waseem Abbas’s executive desk on WhatsApp with an identifiable Offer Reference ID.
6. **Gate 6 (Sub-2s Mobile Performance):** The interactive Offer Builder page must achieve a Google Lighthouse mobile performance score of **>85** on standard 4G mobile emulation.
7. **Gate 7 (Strict TypeScript Purity):** Zero `any` types in the codebase, passing `npm run build` with zero TypeScript compiler errors.

---
*End of Production Acceptance Testing Matrix.*
