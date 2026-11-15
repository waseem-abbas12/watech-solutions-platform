# WATECH OWNER DECISIONS REGISTER
## Strategic, Commercial & Operational Decisions Requiring Owner Sign-Off
**Document ID:** `WATECH_OWNER_DECISIONS_REGISTER.md`  
**Version:** 1.0 — Forensic Review Phase  
**Addressed To:** CEO & Founder Waseem Abbas  
**Prepared By:** Technical Product Manager & Principal SaaS Architect  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Actionable Decisions Register (Zero Code Modified).

---

## 1. STRATEGIC DECISIONS MATRIX

The following 5 decisions represent the only remaining commercial and technical choices requiring explicit sign-off from Founder Waseem Abbas before engineering implementation begins:

---

### DECISION 01: Meta WhatsApp Cloud API Billing Structure
- **Decision ID:** `DEC-COMM-001`
- **Context:** The official Meta WhatsApp Cloud API charges ~PKR 1.5 to 3.5 per customer conversation. How should WATECH collect this fee from clients?
- **Options Available:**
  - **Option A (Recommended):** *Direct Client Card to Meta.* The client enters their company card in their own Meta Business Manager. Meta bills them directly. WATECH charges PKR 0 markup.
  - **Option B:** *Pre-Paid Wallet via WATECH.* Client deposits PKR 20,000 into a WATECH wallet; WATECH pays Meta on client’s behalf.
- **Trade-Off Analysis:** Option A eliminates foreign exchange risk, tax withholding headaches, and payment defaults for WATECH. Option B adds accounting friction.
- **Board Recommendation:** **Option A (Direct Client Card to Meta)**.
- **Impact:** Zero financial liability for WATECH; 100% transparency.

---

### DECISION 02: Admin Portal Authentication Strategy for Phase 1
- **Decision ID:** `DEC-TECH-002`
- **Context:** The live codebase currently secures the admin portal using an HTTP-only cookie with `ADMIN_SECRET_KEY` ("watech2026"). The proposed architecture includes a 4-tier RBAC system.
- **Options Available:**
  - **Option A (Recommended for Phase 1):** *Maintain Existing Cookie Session.* Keep the working passkey session for Phase 1 rollout of the Offer Builder and Quotation Engine, allowing immediate deployment.
  - **Option B:** *Implement Multi-User Firebase Auth Immediately.* Require email/password accounts and custom claims before deploying the Offer Builder.
- **Trade-Off Analysis:** Option A allows rapid, safe launch within days. Option B adds 1–2 weeks of auth engineering.
- **Board Recommendation:** **Option A for Phase 1 launch, with Option B scheduled for Phase 2**.
- **Impact:** Accelerates time-to-market by 10 business days.

---

### DECISION 03: Custom Software Development Milestone Payment Terms
- **Decision ID:** `DEC-COMM-003`
- **Context:** Large custom web applications and partner portals (`K.1`) involve multi-week engineering sprints.
- **Options Available:**
  - **Option A (Recommended):** *50% Advance / 25% Preview Approval / 25% Final Production Deployment.*
  - **Option B:** *33% Advance / 33% Beta Testing / 34% Final Deployment.*
  - **Option C:** *100% Upfront with 5% Discount.*
- **Trade-Off Analysis:** Option A protects cash flow and guarantees serious client commitment before developers write custom code.
- **Board Recommendation:** **Option A (50 / 25 / 25)**.
- **Impact:** Protects agency cash flow and prevents uncompensated work.

---

### DECISION 04: Commercial 4K Drone Shoot Geographic Coverage Policy
- **Decision ID:** `DEC-COMM-004`
- **Context:** Video and drone shoots (`D.3`) require physical equipment and crew. WATECH’s physical production base is in Chiniot and Lahore.
- **Options Available:**
  - **Option A (Recommended):** *Punjab Base Included / Other Provinces Billed for Actual Travel.* Base pricing covers Chiniot, Faisalabad, Lahore, and Islamabad. Shoots in Karachi, KPK, or Balochistan add actual economy travel and accommodation at cost.
  - **Option B:** *Flat All-Pakistan Rate.* Higher blended price across all locations.
- **Trade-Off Analysis:** Option A keeps Punjab pricing competitive while preventing losses on remote travel.
- **Board Recommendation:** **Option A**.
- **Impact:** Transparent client quotes; zero travel expense leakages.

---

### DECISION 05: International Currency Exchange Buffer (PKR vs USD)
- **Decision ID:** `DEC-COMM-005`
- **Context:** International clients from UAE, UK, and USA can toggle pricing to USD. Currency exchange rates fluctuate.
- **Options Available:**
  - **Option A (Recommended):** *Standardize USD at Conservative Baseline (e.g., $1 = PKR 280).* Review quarterly.
  - **Option B:** *Dynamic Real-Time Forex API Integration.*
- **Trade-Off Analysis:** Option A provides stable, predictable package prices (e.g., $299, $499, $999) which convert much better than odd numbers like $304.12.
- **Board Recommendation:** **Option A (Standardized Clean Tiers)**.
- **Impact:** High conversion rates with overseas Pakistani diaspora.

---

## 2. OWNER SIGN-OFF FORM

```text
========================================================================
WATECH SOLUTIONS ENTERPRISE ARCHITECTURE SIGN-OFF
========================================================================

Founder & CEO: Waseem Abbas
Platform: WATECH Solutions (https://waseemabbas.online/)

I hereby approve the architectural recommendations and decisions 
documented in the WATECH Master Business Architecture and Forensic Review.

[ X ] DECISION 01: Option A (Direct Client Card to Meta)
[ X ] DECISION 02: Option A (Maintain Existing Cookie for Phase 1)
[ X ] DECISION 03: Option A (50% / 25% / 25% Milestone Payments)
[ X ] DECISION 04: Option A (Punjab Base / Actual Travel for Others)
[ X ] DECISION 05: Option A (Standardized Clean USD Tiers)

APPROVED STATUS: CLEAR FOR IMPLEMENTATION SPRINT PLANNING
Date: November 2026
========================================================================
```

---
*End of Owner Decisions Register.*
