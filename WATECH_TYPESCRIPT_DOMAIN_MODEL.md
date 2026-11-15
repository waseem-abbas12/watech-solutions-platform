# WATECH TYPESCRIPT DOMAIN MODEL
## Strongly Typed Domain Specification for Business Growth & Offer Engine
**Document ID:** `WATECH_TYPESCRIPT_DOMAIN_MODEL.md`  
**Version:** 1.0 — Architecture & Contract Phase  
**Auditing Council:** Principal SaaS Architect, TypeScript Architect, Senior Next.js Engineer, Database Designer.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Type Specification & Technical Contract (Zero Website Code Modified).

---

## 1. DESIGN PHILOSOPHY & COMPLIANCE

This domain model adheres strictly to the project’s established TypeScript rules:
- **Strict Mode Enabled:** Zero tolerance for `any`. All dynamic payloads utilize discriminated unions, type guards, or `unknown` with runtime parsing.
- **Strict Relationship Integrity:** Strong foreign keys and reference identifiers.
- **Bi-Temporal & Audit Safeguards:** All core entities preserve `createdAt`, `updatedAt`, and `version` fields for version history and immutable quotation auditing.
- **Compatibility:** Seamlessly integrates with existing Firestore schemas in `src/types/database.ts`.

---

## 2. CORE ENUMERATIONS

```typescript
export type BusinessMaturityStage = 
  | "launch"       // Stage 1: New ventures (< 1 year)
  | "build"        // Stage 2: Established needing digital presence (1-3 years)
  | "grow"         // Stage 3: Seeking predictable inbound flow
  | "scale"        // Stage 4: Multi-channel ads + sales ops automation
  | "optimize"     // Stage 5: Efficiency, CRO & margin expansion
  | "enterprise";  // Stage 6: Bespoke custom software & market dominance

export type ServiceCapabilityStatus = 
  | "active_in_house" 
  | "partner_assisted" 
  | "future_capability";

export type PricingModelType = 
  | "fixed_one_time" 
  | "monthly_retainer" 
  | "hybrid" 
  | "custom_quote_required";

export type CurrencyCode = "PKR" | "USD";

export type DependencyActionType = 
  | "recommend" 
  | "require" 
  | "warn" 
  | "replace" 
  | "trigger_discovery";

export type OfferStatus = 
  | "draft" 
  | "submitted" 
  | "under_review" 
  | "quotation_sent" 
  | "approved" 
  | "rejected" 
  | "payment_confirmed" 
  | "in_progress" 
  | "completed" 
  | "cancelled";

export type QuotationStatus = 
  | "draft" 
  | "dispatched" 
  | "accepted" 
  | "declined" 
  | "expired" 
  | "superseded";

export type UserRole = "buyer" | "partner" | "admin" | "superAdmin" | "manager" | "strategist";
```

---

## 3. DOMAIN INTERFACES

### 3.1 BusinessProfile & Customer Models

```typescript
export interface BusinessProfile {
  id: string; // Unique GUID or slug
  businessName: string;
  industrySector: 
    | "real_estate" 
    | "furniture_woodcraft" 
    | "event_management" 
    | "retail_ecommerce" 
    | "professional_services" 
    | "healthcare_clinic" 
    | "manufacturing" 
    | "other";
  operationalMaturity: BusinessMaturityStage;
  approximateYearsInBusiness: number;
  teamSizeRange: "1" | "2-5" | "6-15" | "16-50" | "50+";
  currentWebsiteUrl?: string;
  socialMediaHandles?: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    linkedin?: string;
  };
  monthlyMarketingBudgetComfort: 
    | "under_50k" 
    | "50k_150k" 
    | "150k_400k" 
    | "400k_1m" 
    | "1m_plus" 
    | "custom_enterprise";
  primaryPainPoint: string;
  existingInfrastructureFlags: {
    hasModernWebsite: boolean;
    hasActivePaidAds: boolean;
    hasCrm: boolean;
    hasWhatsAppBot: boolean;
  };
  createdAt: string; // ISO 8601
  updatedAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  whatsappNumber: string; // E.164 standard format (e.g., +923270831470)
  email?: string;
  city: string;
  provinceState: string;
  country: string; // Default "PK"
  associatedBusinessProfileId?: string;
  role: UserRole;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
```

### 3.2 Catalogue, Services & Deliverables Models

```typescript
export interface ServiceCategory {
  id: string;
  slug: string; // e.g., "paid-advertising", "strategy-growth"
  name: string; // e.g., "Paid Advertising & Performance Marketing"
  description: string;
  iconKey: string; // Lucide icon identifier (e.g., "Target", "Globe")
  displayOrder: number;
  isActive: boolean;
  accentColorHex: string; // Defaults to #2563EB or verified palette
  createdAt: string;
  updatedAt: string;
}

export interface Deliverable {
  id: string;
  title: string;
  description: string;
  isStandard: boolean; // True if always included; False if optional add-on
  estimatedHoursToDeliver?: number;
}

export interface ServiceOption {
  id: string;
  name: string; // e.g., "Basic", "Standard", "Aggressive Scale"
  description: string;
  oneTimePriceAmount: number | "custom_quote";
  monthlyRetainerAmount: number | "custom_quote";
  estimatedThirdPartyExpenseRange?: string; // e.g., "PKR 150,000 - 300,000 / mo"
  includedDeliverableIds: string[];
  turnaroundDays: number;
}

export interface AddOn {
  id: string;
  serviceId: string;
  name: string;
  description: string;
  oneTimePriceAmount: number;
  monthlyRetainerAmount: number;
  turnaroundAdditionalDays: number;
  isPopular: boolean;
}

export interface Service {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  shortTagline: string;
  fullDescription: string;
  capabilityStatus: ServiceCapabilityStatus;
  pricingModelType: PricingModelType;
  baseOneTimePrice: number | "custom_quote";
  baseMonthlyPrice: number | "custom_quote";
  thirdPartyPassThroughDescription?: string;
  options: ServiceOption[];
  deliverables: Deliverable[];
  addOns: AddOn[];
  targetAudienceTags: string[];
  requiredPrerequisiteServiceIds: string[]; // Strict hard prerequisites
  displayOrder: number;
  isActive: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}
```

### 3.3 Ready-Made Packages Model

```typescript
export interface PackageItem {
  serviceId: string;
  selectedOptionId: string;
  selectedDeliverableIds: string[];
  isRemovableByCustomer: boolean; // If false, core anchor that cannot be unchecked
}

export interface Package {
  id: string;
  slug: string; // e.g., "predictable-inbound-growth"
  name: string;
  stageTarget: BusinessMaturityStage;
  badgeText?: string; // e.g., "MOST POPULAR", "STAGE 3"
  headline: string;
  idealCustomerProfile: string;
  primaryProblemSolved: string;
  keyOutcomes: string[];
  items: PackageItem[];
  explicitExclusions: string[]; // Scope firewall bullets
  indicativeOneTimeSetupPrice: number | "custom_quote";
  indicativeMonthlyRetainerPrice: number | "custom_quote";
  estimatedThirdPartyPassThrough: string;
  currency: CurrencyCode;
  displayOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}
```

### 3.4 Dependency & Recommendation Rule Models

```typescript
export interface DependencyRule {
  id: string;
  ruleCode: string; // e.g., "RULE-ADS-NEEDS-LP"
  description: string;
  triggerServiceId: string; // The service that triggers evaluation
  conditionOperator: "AND" | "OR" | "NOT_CONTAINS";
  targetConditionServiceIds: string[]; // Services to check for presence
  actionType: DependencyActionType;
  promptQuestionText: string;
  advisoryMessageMarkdown: string;
  recommendedServiceId?: string;
  recommendedOptionId?: string;
  isBlocking: boolean; // If true, customer cannot proceed without resolving
  humanReviewRequired: boolean;
  isActive: boolean;
  createdAt: string;
}
```

### 3.5 Offer, Quotation & Order Life-Cycle Models

```typescript
export interface OfferAnswer {
  questionId: string;
  questionText: string;
  selectedAnswerKey: string;
  userFreeTextResponse?: string;
  timestamp: string;
}

export interface OfferRecommendation {
  ruleId: string;
  recommendedServiceId: string;
  reasonText: string;
  isAccepted: boolean;
}

export interface OfferItem {
  id: string;
  serviceId: string;
  serviceName: string;
  categorySlug: string;
  selectedOptionId: string;
  selectedOptionName: string;
  quantity: number;
  selectedDeliverableIds: string[];
  selectedAddOnIds: string[];
  calculatedOneTimePrice: number | "custom_quote";
  calculatedMonthlyPrice: number | "custom_quote";
  thirdPartyExpenseNote?: string;
}

export interface Offer {
  id: string; // e.g., "WAT-OFFER-2026-8941"
  customerId: string;
  customerSnapshot: Customer;
  businessProfileSnapshot?: BusinessProfile;
  originPackageId?: string; // Set if user loaded a package template
  items: OfferItem[];
  recordedAnswers: OfferAnswer[];
  appliedRecommendations: OfferRecommendation[];
  pricingSummary: {
    totalOneTimeAmount: number | "requires_discovery";
    totalMonthlyRetainerAmount: number | "requires_discovery";
    estimatedAdSpendDirectToNetworks: string;
    estimatedCloudApiUsageCosts: string;
    currency: CurrencyCode;
    discountAmount?: number;
    discountReason?: string;
  };
  status: OfferStatus;
  submissionSource: "web_builder" | "guided_diagnostic" | "admin_manual";
  whatsappDispatchConfirmed: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Quotation {
  id: string; // e.g., "WAT-QUOTE-2026-0042"
  offerId: string;
  customerId: string;
  preparedByUserId: string; // Admin user ID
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
  currency: CurrencyCode;
  paymentTerms: string; // e.g., "50% advance, 25% preview, 25% deployment"
  validUntilDate: string; // ISO date
  status: QuotationStatus;
  clientDecisionNotes?: string;
  pdfGeneratedUrl?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string; // e.g., "WAT-ORD-2026-101"
  quotationId: string;
  offerId: string;
  customerId: string;
  totalAgreedOneTimeAmount: number;
  totalAgreedMonthlyRetainer: number;
  currency: CurrencyCode;
  status: "pending_deposit" | "active_in_progress" | "completed" | "on_hold";
  depositConfirmedDate?: string;
  projectManagerId?: string;
  sharedWorkspaceUrl?: string; // Notion / Trello link
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  entityType: "offer" | "quotation" | "order" | "service";
  entityId: string;
  actorUserId?: string; // If null, triggered by system/customer
  action: string; // e.g., "OFFER_SUBMITTED", "PRICE_OVERRIDDEN", "WHATSAPP_SENT"
  details: Record<string, unknown>; // Strongly validated payload
  timestamp: string;
}
```

---
*End of TypeScript Domain Model Specification.*
