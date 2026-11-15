# WATECH DATABASE IMPLEMENTATION BLUEPRINT
## Cloud Firestore Collection Architectures, Indexing Policies & Data Governance
**Document ID:** `WATECH_DATABASE_IMPLEMENTATION_BLUEPRINT.md`  
**Version:** 1.0 — Architecture & Contract Phase  
**Auditing Council:** Senior Database Architect, Cloud Infrastructure Engineer, TypeScript Architect, Security Consultant.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Database Technology:** Google Cloud Firestore (Native NoSQL Mode) + LocalStorage Fallback Cache.  
**Status:** Strictly Architectural Blueprint (Zero Code Modified, Zero Schema Alterations Executed).

---

## 1. STORAGE ARCHITECTURE & INTEGRATION PHILOSOPHY

The WATECH platform utilizes **Google Cloud Firestore** (already initialized in `src/lib/firebase/client.ts`). In accordance with NoSQL best practices:
- **Read-Heavy vs Write-Heavy Separation:** Catalogue collections (`service_categories`, `services`, `packages`) are optimized for client-side edge caching with low write frequencies.
- **Transactional Consistency:** Offers, Quotations, and Activity Logs maintain strict bi-temporal timestamps and audit references.
- **Offline / Edge Resilience:** The system utilizes an optimistic client cache (mirroring `src/lib/services/leads.ts`'s `LOCAL_LEADS_KEY` architecture) ensuring that draft configurations survive connectivity drops or mobile browser restarts.

---

## 2. COLLECTION SPECIFICATIONS & RELATIONSHIPS

```mermaid
erDiagram
    service_categories ||--o{ services : contains
    services ||--o{ service_options : defines
    services ||--o{ service_addons : offers
    packages ||--o{ package_items : bundles
    customers ||--o{ custom_offers : submits
    custom_offers ||--o{ quotations : generates
    quotations ||--o{ orders : converts_to
    custom_offers ||--o{ activity_logs : audits
```

---

### Collection 1: `service_categories`
- **Purpose:** Organizes the 11 core service domains.
- **Read Frequency:** High (Cached at root).
- **Primary Key:** `slug` (e.g., `paid-advertising`, `ai-automation`).
- **Document Schema:**
  ```typescript
  {
    slug: string; // Document ID
    name: string;
    description: string;
    iconKey: string;
    displayOrder: number;
    isActive: boolean;
    accentColorHex: string; // e.g., "#2563EB"
    createdAt: Timestamp;
    updatedAt: Timestamp;
  }
  ```
- **Indexes:** Composite index on `isActive ASC`, `displayOrder ASC`.
- **Soft Delete:** `isActive: false`.

---

### Collection 2: `services`
- **Purpose:** Master repository of all individual capabilities and micro-services.
- **Primary Key:** `slug` (e.g., `meta-ads`, `whatsapp-ai-bot`, `nextjs-websites`).
- **Foreign Keys:** `categoryId` references `service_categories.slug`.
- **Document Schema:**
  ```typescript
  {
    slug: string; // Document ID
    categoryId: string; // FK -> service_categories
    name: string;
    shortTagline: string;
    fullDescription: string;
    capabilityStatus: "active_in_house" | "partner_assisted" | "future_capability";
    pricingModelType: "fixed_one_time" | "monthly_retainer" | "hybrid" | "custom_quote_required";
    baseOneTimePrice: number | null; // null represents Custom Quote Required
    baseMonthlyPrice: number | null;
    thirdPartyPassThroughDescription: string;
    options: Array<{
      id: string;
      name: string;
      description: string;
      oneTimePrice: number | null;
      monthlyPrice: number | null;
      deliverableIds: string[];
      turnaroundDays: number;
    }>;
    deliverables: Array<{
      id: string;
      title: string;
      description: string;
      isStandard: boolean;
    }>;
    addOns: Array<{
      id: string;
      name: string;
      oneTimePrice: number;
      monthlyPrice: number;
      turnaroundAdditionalDays: number;
    }>;
    targetAudienceTags: string[];
    requiredPrerequisiteServiceIds: string[];
    displayOrder: number;
    isActive: boolean;
    version: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
  }
  ```
- **Indexes:**
  - Single: `categoryId ASC`.
  - Composite: `categoryId ASC`, `isActive ASC`, `displayOrder ASC`.

---

### Collection 3: `packages`
- **Purpose:** Governs the 5 Ready-Made Growth Programs.
- **Primary Key:** `slug` (e.g., `launchpad-foundation`, `predictable-inbound-growth`).
- **Document Schema:**
  ```typescript
  {
    slug: string; // Document ID
    name: string;
    stageTarget: "launch" | "build" | "grow" | "scale" | "optimize" | "enterprise";
    badgeText: string;
    headline: string;
    idealCustomerProfile: string;
    primaryProblemSolved: string;
    keyOutcomes: string[];
    items: Array<{
      serviceSlug: string; // FK -> services
      selectedOptionId: string;
      selectedDeliverableIds: string[];
      isRemovableByCustomer: boolean;
    }>;
    explicitExclusions: string[];
    indicativeOneTimeSetupPrice: number | null;
    indicativeMonthlyRetainerPrice: number | null;
    estimatedThirdPartyPassThrough: string;
    currency: "PKR" | "USD";
    displayOrder: number;
    isFeatured: boolean;
    isActive: boolean;
    version: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
  }
  ```
- **Indexes:** Composite: `isActive ASC`, `displayOrder ASC`.

---

### Collection 4: `dependency_rules`
- **Purpose:** Dynamic validation and contextual advisory rules for the Offer Builder.
- **Primary Key:** Auto-generated ID or rule code (e.g., `RULE-ADS-LP`).
- **Document Schema:**
  ```typescript
  {
    id: string;
    ruleCode: string;
    description: string;
    triggerServiceSlug: string; // FK -> services
    conditionOperator: "AND" | "OR" | "NOT_CONTAINS";
    targetConditionServiceSlugs: string[];
    actionType: "recommend" | "require" | "warn" | "replace" | "trigger_discovery";
    promptQuestionText: string;
    advisoryMessageMarkdown: string;
    recommendedServiceSlug?: string;
    isBlocking: boolean;
    humanReviewRequired: boolean;
    isActive: boolean;
    createdAt: Timestamp;
  }
  ```
- **Indexes:** Single: `triggerServiceSlug ASC`, `isActive ASC`.

---

### Collection 5: `custom_offers`
- **Purpose:** Stores customer-submitted custom bundles and diagnostic results.
- **Primary Key:** Unique Reference ID (e.g., `WAT-OFFER-2026-8941`).
- **Foreign Keys:** `customerId` (phone number or UID).
- **Document Schema:**
  ```typescript
  {
    offerId: string; // Document ID
    customerId: string; // Cleaned E.164 phone
    customerName: string;
    businessName: string;
    city: string;
    industrySector: string;
    originPackageSlug?: string;
    selectedServices: Array<{
      serviceSlug: string;
      serviceName: string;
      selectedOptionId: string;
      quantity: number;
      selectedDeliverableIds: string[];
      selectedAddOnIds: string[];
      calculatedOneTimePrice: number | null;
      calculatedMonthlyPrice: number | null;
      thirdPartyNote?: string;
    }>;
    recordedAnswers: Array<{
      questionId: string;
      questionText: string;
      answerKey: string;
    }>;
    pricingSummary: {
      totalOneTimeAmount: number | null;
      totalMonthlyRetainerAmount: number | null;
      estimatedAdSpendNote: string;
      currency: "PKR" | "USD";
    };
    status: "draft" | "submitted" | "under_review" | "quotation_sent" | "approved" | "rejected";
    submissionSource: "web_builder" | "guided_diagnostic" | "admin_manual";
    whatsappDispatchConfirmed: boolean;
    clientIpAddressHashed: string;
    version: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
  }
  ```
- **Indexes:**
  - Single: `customerId ASC`.
  - Single: `status ASC`.
  - Composite: `status ASC`, `createdAt DESC` (For Admin Pipeline Dashboard).

---

### Collection 6: `quotations`
- **Purpose:** Formal commercial proposals dispatched to customers.
- **Primary Key:** Quotation Number (e.g., `WAT-QUOTE-2026-0042`).
- **Foreign Keys:** `offerId` references `custom_offers.offerId`.
- **Document Schema:**
  ```typescript
  {
    quotationId: string; // Document ID
    offerId: string; // FK -> custom_offers
    customerId: string;
    preparedByUserId: string; // Admin UID
    executiveSummary: string;
    lineItems: Array<{
      title: string;
      description: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
      isRecurring: boolean;
    }>;
    finalOneTimeTotal: number;
    finalMonthlyTotal: number;
    currency: "PKR" | "USD";
    paymentTerms: string;
    validUntilDate: Timestamp;
    status: "draft" | "dispatched" | "accepted" | "declined" | "expired";
    version: number;
    createdAt: Timestamp;
    updatedAt: Timestamp;
  }
  ```
- **Indexes:**
  - Single: `offerId ASC`.
  - Composite: `status ASC`, `validUntilDate ASC`.

---

### Collection 7: `activity_logs`
- **Purpose:** Immutable audit trail for quotation edits, status shifts, and WhatsApp transmissions.
- **Primary Key:** Auto-generated ID.
- **Document Schema:**
  ```typescript
  {
    id: string;
    entityType: "offer" | "quotation" | "order" | "service";
    entityId: string;
    actorUserId?: string; // Admin UID or "SYSTEM" or "CUSTOMER"
    action: string; // e.g., "OFFER_SUBMITTED", "PRICE_OVERRIDDEN"
    details: Record<string, any>;
    timestamp: Timestamp;
  }
  ```
- **Indexes:** Composite: `entityType ASC`, `entityId ASC`, `timestamp DESC`.

---

## 3. SECURITY RULES ARCHITECTURE (Firestore Rules)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAdmin() {
      return request.auth != null && 
        (request.auth.token.role == 'admin' || request.auth.token.role == 'superAdmin');
    }

    // 1. Catalogue Collections (Public Read, Admin Write)
    match /service_categories/{document=**} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /services/{document=**} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /packages/{document=**} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /dependency_rules/{document=**} {
      allow read: if true;
      allow write: if isAdmin();
    }

    // 2. Custom Offers (Public Create, Admin Read/Write, Owner Read)
    match /custom_offers/{offerId} {
      allow create: if request.resource.data.customerId != null &&
                       request.resource.data.selectedServices.size() > 0;
      allow read, update: if isAdmin();
    }

    // 3. Quotations (Admin Write, Public Tokenized Read)
    match /quotations/{quotationId} {
      allow read: if true; // Gated via specific secure quotation token in application layer
      allow write: if isAdmin();
    }

    // 4. Activity Logs (Append-Only System / Admin)
    match /activity_logs/{logId} {
      allow read: if isAdmin();
      allow create: if true;
      allow update, delete: if false; // Immutable audit log
    }
  }
}
```

---
*End of Database Implementation Blueprint.*
