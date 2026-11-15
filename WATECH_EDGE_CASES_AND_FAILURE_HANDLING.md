# WATECH COMMERCIAL EDGE CASES & SECURITY SPECIFICATION
## Failure Mode Analysis, Malicious Input Hardening & Server-Side Security Safeguards
**Document ID:** `WATECH_EDGE_CASES_AND_FAILURE_HANDLING.md`  
**Version:** 1.0 — Validation & Security Phase  
**Auditing Council:** Principal Security Architect, QA Lead, Commercial Operations Strategist.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Architectural Rules (Zero Code Modified).

---

## 1. THE 11 CRITICAL COMMERCIAL EDGE CASES

```mermaid
flowchart TD
    Edge["Edge Case Encountered in Builder / Checkout"] --> Type{"Classification"}
    Type -->|"Empty Cart / Over-Selection"| CartSafety["Boundary Clamp & Defensive UX"]
    Type -->|"Unrealistic Budget / Timeline"| ExpectationClamp["Automated Feasibility Advisory"]
    Type -->|"Price Mutation / In-Flight Change"| VersionPinning["Price Pinning & Version Lock"]
    Type -->|"Duplicate Submission / Network Retry"| IdempotencyEngine["Idempotency Filter (UUID Check)"]
```

### Case 1: Customer Selects Only One Standalone Micro-Service
- **Scenario:** Customer selects *only* "Meta CAPI Setup" (PKR 45,000) and attempts to submit.
- **System Outcome:** Fully supported. The system transitions into *Micro-Checkout Mode*. It skips full business questionnaire steps, asks only for domain & WhatsApp contact, and processes the standalone order.

### Case 2: Customer Selects Every Single Service (Over-Selection)
- **Scenario:** A user checks 25 services simultaneously, producing a massive scope with potential internal overlaps.
- **System Outcome:** System flags offer as `high_complexity_bundle`. Instead of showing a massive calculated total that might induce sticker shock, it displays:  
  *"You have selected an enterprise-level multi-departmental growth system. We recommend consolidating this into the Market Monopoly Enterprise™ program with an assigned Solutions Architect."*

### Case 3: Customer Removes Every Item From a Preloaded Package
- **Scenario:** User loads *Predictable Inbound Growth™*, then unchecks all items one by one until 0 items remain.
- **System Outcome:** Builder gracefully transitions back to *Empty Canvas State*. The sticky pricing summary displays: *"No services selected yet. Add services from the left canvas or reload a package."* Primary CTA button is safely disabled (`disabled={selectedCount === 0}`).

### Case 4: Customer Requests an Impossible Timeline (e.g., "Full Next.js Site in 48 Hours")
- **Scenario:** User enters a custom note demanding delivery in 2 days.
- **System Outcome:** Builder displays minimum algorithmic delivery timeline (e.g., *"Custom Next.js engineering requires a minimum of 14–21 business days for Quality Assurance & Speed Testing"*). Flags offer note for human review.

### Case 5: Customer Enters Unrealistic Budget (e.g., PKR 5,000 for Full Ads + Website)
- **Scenario:** User selects PKR 150k worth of services, but chooses *"Under PKR 50k"* in budget question.
- **System Outcome:** Non-blocking, but displays helpful educational note: *"Your selected services exceed your selected monthly budget comfort zone. We recommend starting with our Launchpad Foundation™ package or discussing a phased milestone rollout."*

### Case 6: Duplicate Submission / Double-Clicking Submit Button
- **Scenario:** User taps "Submit Offer" three times on a slow 3G mobile connection.
- **System Outcome:** Handled by client-side button lock (`isSubmitting === true`) + Server-side **Idempotency Key (UUIDv4)**. Subsequent duplicate requests return the existing `offerId` with zero duplicate Firestore writes.

### Case 7: Price Mutation While Offer Draft Is Open
- **Scenario:** Admin updates Meta Ads retainer from PKR 85k to PKR 95k while a user has a draft open in their browser.
- **System Outcome:** The draft stores the price version ID. Upon checkout, server detects version mismatch, recalculates with current active rates, and displays a polite refresh notice.

### Case 8: Admin Modifies Quotation After Initial Dispatch
- **Scenario:** Strategist adjusts deliverable scope after client feedback.
- **System Outcome:** System generates a new immutable quotation version (e.g., `WAT-QUOTE-2026-0042-V2`). Previous version is marked `superseded`, preserving a complete legal audit trail.

---

## 2. SECURITY & VALIDATION SPECIFICATIONS

### 2.1 Server-Side Price & Dependency Authority
> **Core Security Principle:** **NEVER TRUST THE CLIENT.**
- The frontend Offer Builder calculates indicative prices solely for UX responsiveness.
- When an offer is submitted, the **Server Action completely re-calculates all prices from the database**. Any client-tampered prices sent in the POST payload are discarded.

### 2.2 Input Sanitization & Phone Validation
- **WhatsApp Phone Format:** Must match strict E.164 international standard (`/^\+?[1-9]\d{1,14}$/`). Pakistani numbers formatted with leading `03` are automatically sanitized to `+923...`.
- **Text Injection Prevention:** All free-text inputs are sanitized to prevent XSS (Cross-Site Scripting) or NoSQL query injection before Firestore persistence.

### 2.3 Submission Rate Limiting
- Public offer submission endpoints are protected by IP-based rate limiting (Maximum 5 submissions per 10 minutes per IP) to prevent spam bots from flooding the WhatsApp desk.

---
*End of Commercial Edge Cases & Security Specification.*
