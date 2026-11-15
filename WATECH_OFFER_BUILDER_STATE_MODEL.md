# WATECH OFFER BUILDER STATE MODEL
## State Machine, Reducer Actions, Local Persistence & Back-Navigation Resilience
**Document ID:** `WATECH_OFFER_BUILDER_STATE_MODEL.md`  
**Version:** 1.0 — Architecture & Contract Phase  
**Auditing Council:** Senior React/TypeScript Architect, SaaS State Engineer, UX Reliability Specialist.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Architectural Specification (Zero Code Modified).

---

## 1. STATE MANAGEMENT STRATEGY

To guarantee blazing speed without external package bloat (such as Redux), the Offer Builder utilizes a **React 19 Context + useReducer Architecture** combined with an **Optimistic LocalStorage Cache**.

### Critical Non-Negotiable Rule:
> **Back-Navigation Zero-Data-Loss Guarantee:** Navigating backward to view previous categories, opening modal drawers, or refreshing the browser **MUST NEVER** silently erase a customer’s configured selections.

---

## 2. THE BUILDER STATE SHAPE

```typescript
export interface ConfiguredItemState {
  serviceSlug: string;
  selectedOptionId: string;
  quantity: number;
  selectedDeliverableIds: string[];
  selectedAddOnIds: string[];
  isLockedFromRemoval?: boolean; // For core package anchors
}

export interface OfferBuilderState {
  // Navigation & Flow
  currentStep: 1 | 2 | 3; // 1: Select/Customize, 2: Review, 3: Success
  activeCategorySlug: string;
  selectedPackageSlug: string | null; // Null if started from blank canvas
  
  // Selections
  configuredItems: Record<string, ConfiguredItemState>; // Keyed by serviceSlug
  
  // Dependency & Diagnostic Questions
  questionAnswers: Record<string, string>; // Keyed by ruleCode
  activeAdvisories: Array<{
    ruleCode: string;
    message: string;
    suggestedServiceSlug?: string;
    severity: "advisory" | "critical";
  }>;

  // Authoritative Pricing Cache (From Server Action)
  pricingCache: {
    oneTimeTotal: number | "requires_discovery";
    monthlyRetainerTotal: number | "requires_discovery";
    thirdPartyAdSpendNote: string;
    isCalculating: boolean;
    lastCalculatedTimestamp: number;
  };

  // Customer Contact Info (Step 2/3)
  customerDetails: {
    fullName: string;
    whatsappNumber: string;
    city: string;
    businessName: string;
    industrySector: string;
  };

  // Operational Flags
  isSubmitting: boolean;
  submissionError: string | null;
  submittedOfferId: string | null;
  hasUnsavedChanges: boolean;
}
```

---

## 3. STATE TRANSITIONS & REDUCER ACTION TAXONOMY

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> EmptyState: No Draft Found
    Initializing --> RestoredDraft: Found LocalStorage
    EmptyState --> ActiveSelection: Toggle Service
    RestoredDraft --> ActiveSelection: Modify Item
    ActiveSelection --> PackageLoaded: Load Ready-Made Package
    PackageLoaded --> ActiveSelection: Toggle Item Option
    ActiveSelection --> AdvisoryTriggered: Dependency Evaluated
    AdvisoryTriggered --> ActiveSelection: Answer Recorded
    ActiveSelection --> ReviewStep: Click "Review Offer"
    ReviewStep --> ActiveSelection: Back to Edit
    ReviewStep --> Submitting: Confirm & Dispatch
    Submitting --> SuccessState: 201 Created
    Submitting --> ReviewStep: Error (Retryable)
```

### Action Types Specification:

```typescript
export type OfferBuilderAction =
  | { type: "INITIALIZE_FROM_STORAGE"; payload: OfferBuilderState }
  | { type: "LOAD_PACKAGE_TEMPLATE"; payload: { packageSlug: string; items: ConfiguredItemState[] } }
  | { type: "RESET_TO_BLANK_CANVAS" }
  | { type: "TOGGLE_SERVICE_SELECTION"; payload: { serviceSlug: string; defaultOptionId: string } }
  | { type: "SET_SERVICE_OPTION"; payload: { serviceSlug: string; optionId: string } }
  | { type: "SET_SERVICE_QUANTITY"; payload: { serviceSlug: string; quantity: number } }
  | { type: "TOGGLE_DELIVERABLE"; payload: { serviceSlug: string; deliverableId: string } }
  | { type: "TOGGLE_ADDON"; payload: { serviceSlug: string; addOnId: string } }
  | { type: "SET_ACTIVE_CATEGORY"; payload: { categorySlug: string } }
  | { type: "RECORD_QUESTION_ANSWER"; payload: { ruleCode: string; answerKey: string } }
  | { type: "SET_ADVISORIES"; payload: { advisories: OfferBuilderState["activeAdvisories"] } }
  | { type: "PRICING_CALCULATION_START" }
  | { type: "PRICING_CALCULATION_SUCCESS"; payload: OfferBuilderState["pricingCache"] }
  | { type: "SET_STEP"; payload: { step: 1 | 2 | 3 } }
  | { type: "UPDATE_CUSTOMER_DETAILS"; payload: Partial<OfferBuilderState["customerDetails"]> }
  | { type: "SUBMISSION_START" }
  | { type: "SUBMISSION_SUCCESS"; payload: { offerId: string } }
  | { type: "SUBMISSION_FAILURE"; payload: { errorMessage: string } };
```

---

## 4. LOCAL PERSISTENCE & AUTO-SAVE PROTOCOL

To ensure resilience across mobile interruptions:
1. **Debounced LocalStorage Synchronization:** Any state mutation triggers a 500ms debounced write to `localStorage.setItem("watech_offer_draft_v1", JSON.stringify(state))`.
2. **Draft Expiration Safeguard:** Stored drafts maintain an expiry timestamp (default 14 days). Drafts older than 14 days trigger a gentle banner: *"Welcome back! We restored your customized offer from your last visit."*
3. **URL Shareability:** The state can serialize to a compressed URL hash (e.g., `waseemabbas.online/offer-builder#draft=eyJpdGV...`), allowing a client to share their customized package with business partners via WhatsApp.

---
*End of Offer Builder State Model Specification.*
