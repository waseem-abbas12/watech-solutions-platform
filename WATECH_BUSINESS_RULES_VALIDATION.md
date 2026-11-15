# WATECH BUSINESS RULES VALIDATION & THIRD-PARTY POLICIES
## Cross-Package Matrix Testing, Scope Conflict Firewalls & WhatsApp API Financial Policies
**Document ID:** `WATECH_BUSINESS_RULES_VALIDATION.md`  
**Version:** 1.0 — Validation & Pricing Phase  
**Auditing Council:** QA Lead, Commercial Operations Strategist, SaaS Security Architect.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Architectural Rules (Zero Code Modified).

---

## 1. CROSS-PACKAGE CONFLICT RESOLUTION MATRIX

The Offer Builder validates every combination of service selections against potential scope collisions:

| Potential Conflict Scenario | System Classification | Operational Resolution | System Action |
| :--- | :---: | :--- | :--- |
| **Selecting Next.js Corporate Web (F.1) + Standalone Landing Page (F.2)** | `Scope Overlap` | The corporate website already includes custom conversion landing page templates. | System prompts: *"Your corporate site includes a dedicated landing page. Do you need an extra independent page?"* |
| **Selecting Meta CAPI (E.4) inside Predictable Inbound Growth™** | `Duplicate Item` | Meta CAPI is already included standard in the *Predictable Inbound Growth™* package. | Disables redundant add-on and alerts client: *"Already included in your package at no extra charge."* |
| **Selecting Full CRM (I.1) when client already uses HubSpot** | `Scope Adjustment` | Avoids charging client for duplicate CRM architecture setup. | Downscales service to *HubSpot Webhook & n8n Sync* with reduced setup fee. |
| **Selecting Short-Form Video (D.1) without Paid Ad Management (E.1)** | `Permissible Standalone` | Client wants video reels for organic social media only. | **PASS (Valid)**. System displays optional recommendation: *"Boost these videos with Meta Ads for 5x reach?"* |
| **Selecting Custom Software (K.1) without Discovery Session** | `Requires Human Review` | Complex multi-tenant software cannot be quoted blindly. | Locks calculation into **`[CUSTOM QUOTE REQUIRED]`** and routes to senior architect. |
| **Selecting Future Capability (Not Yet Active)** | `Capability Gated` | Service marked as `future_capability` in catalogue. | Shows badge: *"Available by Special Application"*; adds to waitlist. |

---

## 2. OFFICIAL WHATSAPP CLOUD API & THIRD-PARTY COST POLICY

A major risk in digital agencies is client backlash over surprise recurring third-party API bills. WATECH enforces an uncompromising **Transparent Pass-Through Policy**:

```mermaid
flowchart TD
    WATECH["WATECH Agency Retainer (Setup & Management)"] --- Separated["STRICT FINANCIAL SEPARATION"] --- Meta["Meta & Third-Party Vendors (Pass-Through)"]
    WATECH -->|"Invoice 1"| ClientCard1["Paid to WATECH: System Engineering & Bot Architecture"]
    Meta -->|"Invoice 2"| ClientCard2["Paid Directly to Meta: WhatsApp Conversation Fees (~PKR 1.5-3/chat)"]
```

### 2.1 The Recommended Operating Model: Direct Client Billing to Meta
1. **Client-Owned WhatsApp Cloud API Account:** The WhatsApp Business API account is registered under the client’s own verified Meta Business Portfolio.
2. **Direct Card Payment to Meta:** The client attaches their company credit/debit card directly inside Meta Business Manager. Meta bills the client directly for conversation charges.
3. **Zero Markup by WATECH:** WATECH charges **PKR 0** markup on Meta conversation fees. This guarantees complete audit transparency and protects WATECH from unexpected foreign exchange currency liabilities.
4. **Dynamic Rate Disclosure:** Proposals explicitly state:  
   > *"Meta WhatsApp Cloud API conversation rates are determined directly by Meta Inc. (currently ~PKR 1.5 to 3.5 per service conversation in Pakistan). WATECH charges zero commission on WhatsApp message fees."*

---

## 3. SCOPE CONFLICT FIREWALLS

To prevent scope creep and post-sale disputes, every commercial agreement enforces these standard boundaries:

1. **Ad Spend Excluded from Agency Retainer:** Media ad spend is paid directly to Meta, Google, or TikTok. If client pauses ad spend, WATECH’s monthly management retainer remains active for ongoing optimization, testing, and creative refresh.
2. **Telecalling Exclusion:** WATECH generates, filters, and qualifies inbound leads via AI bots and CRM pipelines. Physical phone calling, in-person meetings, and property site tours are conducted by the client’s internal sales team.
3. **Turnaround SLA Enforcement:** Revision requests must be submitted within 7 business days of milestone delivery. Submissions exceeding 14 days without client feedback are automatically marked approved.

---
*End of Business Rules Validation Specification.*
