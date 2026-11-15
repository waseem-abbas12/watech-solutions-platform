# WATECH SERVICE DEPENDENCY MATRIX
## Automated Compatibility Engine, Prerequisite Rules & Advisory Triggers
**Document ID:** `WATECH_SERVICE_DEPENDENCY_MATRIX.md`  
**Version:** 1.0 — Validation & Pricing Phase  
**Auditing Council:** Systems Architect, Business Rules Engineer, Lead QA Specialist.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Architectural Rules (Zero Code Modified).

---

## 1. DEPENDENCY ENGINE GOVERNANCE

The WATECH Dependency Engine enforces architectural and commercial integrity.  
**Core Policy:** Recommendations are **contextual and advisory**; the system **never** silently forces an unrequested paid service into a client’s cart without explicit consent.

```mermaid
flowchart TD
    Trigger["Service Selected in Builder"] --> Check{"Does it have prerequisite dependencies?"}
    Check -->|No| Clean["Proceed with Selection"]
    Check -->|Yes| Prompt["Render Contextual Advisory Question"]
    Prompt --> UserChoice{"Customer Response"}
    UserChoice -->|"Already Have Prerequisite"| Audit["Add Free Verification Audit to Scope"]
    UserChoice -->|"Need Prerequisite"| Suggest["Suggest Complementary Service (1-Click Add)"]
    UserChoice -->|"Bypass Warning"| Warning["Record Technical Risk Warning on Proposal"]
```

---

## 2. THE 8 MASTER DEPENDENCY RULES

### RULE 1: Meta Ads (`E.1`) → Conversion Landing Page & Tracking
- **Trigger:** Selection of `Meta Ads Performance Engine (E.1)`.
- **Required Diagnostic Question:** *"Where will ad traffic be directed to capture leads?"*
- **Conditions:**
  - If `Landing Pages (F.2)` or `Corporate Website (F.1)` is present in selection → **PASS (Valid)**.
  - If neither is present → **TRIGGER ADVISORY**.
- **Advisory Message:** *"Paid traffic sent to slow or generic homepages burns budget. We strongly advise pairing Meta Ads with a high-speed Next.js Conversion Landing Page."*
- **Blocking Condition:** Non-blocking. (Customer can opt to direct traffic to WhatsApp Business, in which case Rule 5 is triggered).
- **Alternative Solution:** Direct WhatsApp Click-to-Chat Ad Routing.
- **Human Review:** Yes, strategist verifies client’s destination URL during initial review.

---

### RULE 2: CRM & Sales Pipeline (`I.1`) → Duplicate System Check
- **Trigger:** Selection of `Multi-Stage Sales Pipeline & CRM (I.1)`.
- **Required Diagnostic Question:** *"Do you already actively use an external CRM system (e.g., HubSpot, Zoho)?"*
- **Conditions:**
  - If customer answers "Yes" → **TRIGGER REPLACEMENT**.
- **System Action:** Automatically switches deliverable from *New CRM Installation* to *Existing CRM Webhook Integration & Optimization*, saving the client redundant software setup fees.
- **Warning:** None (Positive cost-saving advisory).
- **Blocking Condition:** Non-blocking.

---

### RULE 3: Next.js Corporate Website (`F.1`) → Domain & Content Requirements
- **Trigger:** Selection of `Next.js 16 Corporate Website (F.1)`.
- **Required Diagnostic Question:** *"Do you already own a registered domain and brand copywriting text?"*
- **Conditions:**
  - If customer has domain → Prompt for domain registrar name.
  - If customer lacks domain → Prompt: *"WATECH will handle .com / .com.pk registration at cost (~PKR 3,500/year)."*
  - If customer lacks copywriting → Add *Professional Copywriting Suite* deliverable.
- **Blocking Condition:** Non-blocking.

---

### RULE 4: National & Local SEO (`G.1`, `G.2`) → CMS & Ownership Access
- **Trigger:** Selection of `National SEO (G.2)` or `Local SEO (G.1)`.
- **Required Diagnostic Question:** *"Do you possess administrative access to your website's hosting and Google Search Console?"*
- **Conditions:**
  - If customer has custom closed proprietary website (e.g., Wix, closed site builder) → **TRIGGER WARNING**: *"Certain closed site builders restrict deep technical SEO schema injection."*
- **Alternative Solution:** Migrate to headless Next.js or focus exclusively on off-page Google Business Profile optimization.
- **Human Review:** Mandatory before contract execution.

---

### RULE 5: WhatsApp AI Qualification Bot (`J.1`) → Meta Cloud API Verification
- **Trigger:** Selection of `24/7 WhatsApp AI Bot (J.1)`.
- **Required Diagnostic Question:** *"Do you have a dedicated, verified phone number ready for the official Meta Cloud API?"*
- **Conditions:**
  - Phone number cannot currently be registered on standard personal/business mobile WhatsApp apps during API onboarding.
- **Advisory Message:** *"Official Meta Cloud API requires a clean phone number not linked to standard mobile WhatsApp. WATECH provides full migration guidance."*
- **Blocking Condition:** Non-blocking during quotation; blocking during technical deployment.

---

### RULE 6: Meta Conversions API (CAPI) (`E.4`) → Domain & Business Portfolio
- **Trigger:** Selection of `Meta Conversions API (E.4)`.
- **Required Diagnostic Question:** *"Do you have full Admin access to your Meta Business Portfolio and website domain DNS?"*
- **Conditions:**
  - Server-side CAPI event deduplication requires adding a DNS TXT verification record.
- **Warning:** *"Without DNS access, server-side event tracking cannot be verified."*
- **Human Review:** Yes, technical onboarding call required.

---

### RULE 7: n8n Autonomous Workflow Engineering (`J.2`) → Process Stability
- **Trigger:** Selection of `n8n Workflow Automation (J.2)`.
- **Required Diagnostic Question:** *"Which external software apps do you need to synchronize?"*
- **Conditions:**
  - External apps must support REST APIs or webhooks.
- **Warning:** *"Manual paper systems cannot be automated until digitized into a modern database or spreadsheet."*
- **Human Review:** Yes, solutions architect reviews API documentation for external tools.

---

### RULE 8: Custom Software & Internal Portals (`K.1`) → Mandatory Discovery Gate
- **Trigger:** Selection of `Custom Web Applications (K.1)`.
- **Conditions:**
  - Software development pricing cannot be calculated algorithmically.
- **System Action:** Enforces **`[CUSTOM QUOTE REQUIRED — DISCOVERY]`**.
- **Blocking Condition:** Client can submit the offer, but the total is marked as *Subject to Discovery Call*.
- **Human Review:** 100% Mandatory. Discovery session booked with CEO Waseem Abbas and Lead Engineer.

---
*End of Service Dependency Matrix.*
