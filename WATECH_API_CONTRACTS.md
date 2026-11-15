# WATECH API CONTRACTS
## REST & Server Action Endpoints Specification for Offer Engine & Admin Services
**Document ID:** `WATECH_API_CONTRACTS.md`  
**Version:** 1.0 — Architecture & Contract Phase  
**Auditing Council:** Principal API Architect, Senior Next.js Engineer, Security Specialist.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Standard Response Envelope:** All endpoints adhere to a standardized JSON response format.  
**Status:** Strictly Architectural Contract (Zero Code Modified, Zero Endpoints Deployed).

---

## 1. STANDARD RESPONSE ENVELOPES & ERROR FORMATS

### 1.1 Success Response Envelope
```typescript
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    timestamp: string; // ISO 8601
    requestId: string;
    version: string;
  };
}
```

### 1.2 Error Response Envelope
```typescript
export interface ApiErrorResponse {
  success: false;
  error: {
    code: string; // e.g., "INVALID_DEPENDENCY", "UNAUTHORIZED", "RATE_LIMITED"
    message: string; // Human-readable explanation
    details?: Array<{
      field: string;
      issue: string;
    }>;
  };
  meta: {
    timestamp: string;
    requestId: string;
  };
}
```

---

## 2. API ENDPOINTS SPECIFICATION MATRIX

```mermaid
flowchart LR
    Client["Client Browser (Next.js 16)"] --> PublicAPIs["Public Offer Endpoints (/api/offers/*)"]
    Client --> AdminAPIs["Admin Gated Endpoints (/api/admin/*)"]
    PublicAPIs --> Firestore["Cloud Firestore"]
    AdminAPIs --> Firestore
    PublicAPIs --> WhatsAppBot["Meta WhatsApp Cloud API Webhook"]
```

---

### Endpoint 1: Fetch Service Catalogue
- **Method / Route:** `GET /api/services/catalogue`
- **Purpose:** Retrieves the full, active 11-category service directory with options, deliverables, and base pricing.
- **Auth:** Public (`None`).
- **Cache-Control:** `public, s-maxage=3600, stale-while-revalidate=86400` (Edge Cached).
- **Request:** None.
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "categories": [
        {
          "slug": "paid-advertising",
          "name": "Paid Advertising",
          "iconKey": "Target",
          "displayOrder": 1,
          "services": [
            {
              "slug": "meta-ads",
              "name": "Meta Ads Performance Engine",
              "pricingModelType": "monthly_retainer",
              "baseMonthlyPrice": 85000,
              "options": [
                { "id": "opt-standard", "name": "Standard Scale", "monthlyPrice": 85000 }
              ]
            }
          ]
        }
      ]
    }
  }
  ```
- **Error Codes:** `500 INTERNAL_SERVER_ERROR`.

---

### Endpoint 2: Fetch Ready-Made Package Details
- **Method / Route:** `GET /api/packages/[slug]`
- **Purpose:** Fetches full deliverable breakdown, exclusions, and pre-selected items for a specific package.
- **Auth:** Public (`None`).
- **Params:** `slug` (string, required).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "package": {
        "slug": "predictable-inbound-growth",
        "name": "Predictable Inbound Growth™",
        "stageTarget": "grow",
        "indicativeMonthlyRetainerPrice": 85000,
        "items": [
          { "serviceSlug": "meta-ads", "selectedOptionId": "opt-standard", "isRemovable": true },
          { "serviceSlug": "landing-pages", "selectedOptionId": "opt-single", "isRemovable": false }
        ],
        "explicitExclusions": ["Manual telecalling by agency", "Custom ERP software"]
      }
    }
  }
  ```
- **Error Codes:** `404 PACKAGE_NOT_FOUND`.

---

### Endpoint 3: Validate Service Selection & Dependencies
- **Method / Route:** `POST /api/offers/validate`
- **Purpose:** Server-side validation of customer's selected service bundle against active dependency rules.
- **Auth:** Public (`None`).
- **Rate Limit:** 30 requests/minute per IP.
- **Request Body:**
  ```json
  {
    "selectedServiceSlugs": ["meta-ads"],
    "existingInfrastructure": {
      "hasModernWebsite": false,
      "hasActivePaidAds": false
    }
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "isValid": true,
      "advisoryWarnings": [
        {
          "ruleCode": "RULE-ADS-LP",
          "severity": "recommendation",
          "message": "Meta Ads requires a fast, dedicated landing page to prevent ad spend waste.",
          "suggestedServiceSlug": "landing-pages"
        }
      ],
      "blockingErrors": []
    }
  }
  ```

---

### Endpoint 4: Calculate Indicative Pricing
- **Method / Route:** `POST /api/offers/calculate-pricing`
- **Purpose:** Authoritative server-side calculation of the 3 transparent pricing buckets.
- **Auth:** Public (`None`).
- **Idempotency:** Yes.
- **Request Body:**
  ```json
  {
    "items": [
      {
        "serviceSlug": "meta-ads",
        "optionId": "opt-standard",
        "quantity": 1,
        "selectedAddOnIds": ["addon-ugc-hooks"]
      },
      {
        "serviceSlug": "landing-pages",
        "optionId": "opt-single",
        "quantity": 1,
        "selectedAddOnIds": []
      }
    ],
    "targetMonthlyAdSpend": 150000,
    "currency": "PKR"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "oneTimeSetupTotal": 45000,
      "monthlyRetainerTotal": 85000,
      "passThroughExpenses": {
        "estimatedDirectMediaAdSpend": 150000,
        "estimatedCloudApiFees": "Pennies per WhatsApp chat (Paid to Meta)",
        "currency": "PKR"
      },
      "requiresDiscoveryQuote": false,
      "currency": "PKR"
    }
  }
  ```

---

### Endpoint 5: Submit Custom Offer
- **Method / Route:** `POST /api/offers/submit`
- **Purpose:** Persists finalized offer to Firestore, triggers n8n webhook, and returns WhatsApp URL redirect.
- **Auth:** Public (`None`).
- **Rate Limit:** 5 submissions per 10 minutes per IP.
- **Idempotency:** Enforced via client-generated `idempotencyKey` UUID.
- **Request Body:**
  ```json
  {
    "idempotencyKey": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "customer": {
      "fullName": "Muhammad Usman",
      "whatsappNumber": "+923001234567",
      "city": "Lahore"
    },
    "businessName": "Al-Rehman Developers",
    "industrySector": "real_estate",
    "originPackageSlug": "predictable-inbound-growth",
    "selectedItems": [
      { "serviceSlug": "meta-ads", "optionId": "opt-standard", "quantity": 1 }
    ],
    "answers": [
      { "questionId": "q-monthly-spend", "answerKey": "150k_300k" }
    ]
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "offerId": "WAT-OFFER-2026-8941",
      "status": "submitted",
      "whatsappRedirectUrl": "https://wa.me/923270831470?text=Assalam-o-Alaikum%20WATECH...",
      "createdAt": "2026-11-09T03:00:00Z"
    }
  }
  ```
- **Error Codes:**
  - `400 INVALID_PHONE_NUMBER` (Must match E.164 standard).
  - `409 DUPLICATE_SUBMISSION` (Idempotency key already processed).
  - `429 RATE_LIMIT_EXCEEDED`.

---

### Endpoint 6: Retrieve Offer Status
- **Method / Route:** `GET /api/offers/[offerId]/status`
- **Purpose:** Real-time milestone and review tracking for customer.
- **Auth:** Public (Gated by `offerId` + `customerPhoneLast4Digits` query param).
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "offerId": "WAT-OFFER-2026-8941",
      "status": "under_review",
      "statusLabel": "Senior Strategist Reviewing Scope",
      "estimatedQuotationReadyDate": "2026-11-09T12:00:00Z"
    }
  }
  ```

---

### Endpoint 7: Admin Review & Status Update
- **Method / Route:** `POST /api/admin/offers/[offerId]/review`
- **Purpose:** Admin moves offer through review stages, leaves internal notes, or updates scope.
- **Auth:** Bearer Token (Firebase Auth User with `role: "admin"`).
- **Request Body:**
  ```json
  {
    "newStatus": "scope_confirmed",
    "internalNotes": "Verified landing page URL; client has active Meta ad account.",
    "assignedStrategistId": "admin-waseem-01"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": { "offerId": "WAT-OFFER-2026-8941", "status": "scope_confirmed" }
  }
  ```
- **Error Codes:** `401 UNAUTHORIZED`, `403 FORBIDDEN`.

---

### Endpoint 8: Create Official Formal Quotation
- **Method / Route:** `POST /api/admin/quotations/create`
- **Purpose:** Compiles an approved offer into an official, immutable legal proposal.
- **Auth:** Admin Only.
- **Request Body:**
  ```json
  {
    "offerId": "WAT-OFFER-2026-8941",
    "executiveSummary": "Turnkey Real Estate Growth Engine for Al-Rehman Developers.",
    "lineItems": [
      {
        "title": "Meta Performance Ads & CAPI",
        "description": "Full ad set management & server-side event tracking",
        "quantity": 1,
        "unitPrice": 85000,
        "totalPrice": 85000,
        "isRecurring": true
      }
    ],
    "finalOneTimeTotal": 45000,
    "finalMonthlyTotal": 85000,
    "paymentTerms": "50% upfront milestone deposit",
    "validityDays": 14
  }
  ```
- **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "data": {
      "quotationId": "WAT-QUOTE-2026-0042",
      "offerId": "WAT-OFFER-2026-8941",
      "validUntilDate": "2026-11-23T23:59:59Z",
      "status": "dispatched"
    }
  }
  ```

---

### Endpoint 9: Client Approve or Reject Quotation
- **Method / Route:** `POST /api/quotations/[quotationId]/decision`
- **Purpose:** Client registers formal acceptance or requests revision.
- **Auth:** Public Tokenized Access (Unique 64-char crypto hash in URL).
- **Request Body:**
  ```json
  {
    "decision": "accepted",
    "digitalSignature": "Muhammad Usman",
    "clientNotes": "Terms approved. Ready for invoice."
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "quotationId": "WAT-QUOTE-2026-0042",
      "status": "accepted",
      "nextStep": "Bank transfer / deposit invoice dispatched to WhatsApp."
    }
  }
  ```

---
*End of API Contracts Specification.*
