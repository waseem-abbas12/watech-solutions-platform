/**
 * WATECH SOLUTIONS - OFFER BUILDER & SERVICE CATALOGUE DOMAIN TYPES
 * Derived from WATECH_TYPESCRIPT_DOMAIN_MODEL.md
 * Strict typing enabled - Zero 'any' types
 */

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
  | "recurring_monthly"
  | "hybrid" 
  | "custom_quote_required";

export type CurrencyCode = "PKR" | "USD" | "AED" | "SAR" | "GBP";

export type BillingCycle = "monthly" | "quarterly" | "annual";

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
  | "scope_confirmed"
  | "quotation_sent" 
  | "approved" 
  | "payment"
  | "in_progress" 
  | "completed"
  | "rejected";

export interface BusinessProfile {
  businessName: string;
  industrySector: string;
  operationalMaturity: BusinessMaturityStage;
  approximateYearsInBusiness?: number;
  currentWebsiteUrl?: string;
  monthlyMarketingBudgetComfort: string;
  primaryPainPoint?: string;
  hasModernWebsite?: boolean;
  hasActivePaidAds?: boolean;
  hasCrm?: boolean;
  hasWhatsAppBot?: boolean;
}

export interface Customer {
  fullName: string;
  whatsappNumber: string;
  email?: string;
  city: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  displayOrder: number;
  isActive: boolean;
  accentColorHex: string;
}

export interface Deliverable {
  id: string;
  title: string;
  description: string;
  isStandard: boolean;
}

export interface ServiceOption {
  id: string;
  name: string;
  description: string;
  oneTimePriceAmount: number | null; // null = Custom quote
  monthlyRetainerAmount: number | null;
  estimatedThirdPartyExpenseRange?: string;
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
  categorySlug: string;
  slug: string;
  name: string;
  shortTagline: string;
  fullDescription: string;
  capabilityStatus: ServiceCapabilityStatus;
  pricingModelType: PricingModelType;
  baseOneTimePrice: number | null;
  baseMonthlyPrice: number | null;
  thirdPartyPassThroughDescription?: string;
  options: ServiceOption[];
  deliverables: Deliverable[];
  addOns: AddOn[];
  targetAudienceTags: string[];
  requiredPrerequisiteServiceIds: string[];
  displayOrder: number;
  isActive: boolean;
  version: number;
}

export interface PackageItem {
  serviceSlug: string;
  selectedOptionId: string;
  isRemovableByCustomer: boolean;
}

export interface Package {
  id: string;
  slug: string;
  name: string;
  stageTarget: BusinessMaturityStage;
  badgeText?: string;
  headline: string;
  idealCustomerProfile: string;
  primaryProblemSolved: string;
  keyOutcomes: string[];
  items: PackageItem[];
  explicitExclusions: string[];
  indicativeOneTimeSetupPrice: number | null;
  indicativeMonthlyRetainerPrice: number | null;
  estimatedThirdPartyPassThrough: string;
  currency: CurrencyCode;
  displayOrder: number;
  isFeatured: boolean;
  isActive: boolean;
}

export interface DependencyRule {
  id: string;
  ruleCode: string;
  description: string;
  triggerServiceSlug: string;
  conditionOperator: "AND" | "OR" | "NOT_CONTAINS";
  targetConditionServiceSlugs: string[];
  actionType: DependencyActionType;
  promptQuestionText: string;
  advisoryMessageMarkdown: string;
  recommendedServiceSlug?: string;
  recommendedOptionId?: string;
  isBlocking: boolean;
  humanReviewRequired: boolean;
  isActive: boolean;
}

export interface ConfiguredItemSelection {
  serviceSlug: string;
  selectedOptionId: string;
  quantity?: number;
  selectedDeliverableIds?: string[];
  selectedAddOnIds?: string[];
  isLockedFromRemoval?: boolean;
  packageId?: string;
  isRemovableByCustomer?: boolean;
}

export interface CalculatedOfferPricing {
  oneTimeSetupTotal: number;
  monthlyRetainerTotal: number;
  thirdPartyExpenses: {
    estimatedMediaAdSpend: number;
    estimatedCloudApiFees: string;
    currency: CurrencyCode;
  };
  requiresDiscoveryQuote: boolean;
  currency: CurrencyCode;
}

export interface SubmittedOfferPayload {
  offerId: string;
  customer: Customer;
  businessProfile: BusinessProfile;
  originPackageSlug?: string;
  items: Array<{
    serviceSlug: string;
    serviceName: string;
    optionId: string;
    optionName: string;
    quantity: number;
    oneTimePrice: number | null;
    monthlyPrice: number | null;
    selectedAddOns: string[];
  }>;
  answers: Record<string, string>;
  pricingSummary: CalculatedOfferPricing;
  status: OfferStatus;
  submissionSource: "web_builder" | "guided_diagnostic";
  createdAt: string;
}

export interface AppliedDiscount {
  code: string;
  name: string;
  percentage: number;
  amount: number;
  type: "bundle" | "quarterly_prepay" | "annual_prepay" | "voucher";
}

export interface AuthoritativeLineItem {
  serviceSlug: string;
  serviceName: string;
  optionId: string;
  optionName: string;
  quantity: number;
  unitOneTime: number | null;
  unitMonthly: number | null;
  totalOneTime: number | null;
  totalMonthly: number | null;
  addOnsTotalOneTime: number;
  addOnsTotalMonthly: number;
  selectedAddOns: string[];
  isCustomQuote: boolean;
}

export interface AuthoritativePricingResult {
  oneTimeSetupTotal: number;
  monthlyRetainerTotal: number;
  baseOneTimeSubtotal: number;
  baseMonthlySubtotal: number;
  currency: CurrencyCode;
  exchangeRateApplied: number;
  billingCycle: BillingCycle;
  appliedDiscounts: AppliedDiscount[];
  thirdPartyExpenses: {
    estimatedMediaAdSpend: number;
    estimatedCloudApiFees: string;
    estimatedDomainFees: number;
    currency: CurrencyCode;
  };
  lineItems: AuthoritativeLineItem[];
  requiresDiscoveryQuote: boolean;
  priceValidityDays: number;
  snapshotHash: string;
  calculatedAt: string;
  expiresAt: string;
}

export interface DependencyAdvisory {
  ruleCode: string;
  triggerServiceSlug: string;
  title: string;
  message: string;
  suggestedServiceSlug?: string;
  severity: "recommendation" | "warning";
  isBlocking: boolean;
}

export interface DependencyValidationResult {
  isValid: boolean;
  advisories: DependencyAdvisory[];
  blockingErrors: Array<{ ruleCode: string; message: string }>;
}

export interface PublicOfferTrackingData {
  offerId: string;
  status: OfferStatus;
  statusLabel: string;
  createdAt: string;
  expiresAt: string;
  isExpired: boolean;
  itemCount: number;
  serviceNames: string[];
  pricingSummary: {
    oneTimeSetupTotal: number;
    monthlyRetainerTotal: number;
    currency: CurrencyCode;
    requiresDiscoveryQuote: boolean;
  };
}

export interface OfferRecord {
  offerId: string;
  idempotencyKey?: string;
  customer: Customer;
  businessProfile: BusinessProfile;
  originPackageSlug?: string;
  items: AuthoritativeLineItem[];
  answers: Record<string, string>;
  pricingSnapshot: AuthoritativePricingResult;
  status: OfferStatus;
  submissionSource: "web_builder" | "guided_diagnostic";
  clientIp?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
  adminNotes?: string[];
  assignedAdmin?: string;
  adjustedPricing?: {
    discountPercentage?: number;
    discountAmount?: number;
    discountReason?: string;
    finalOneTimeSetup?: number;
    finalMonthlyRetainer?: number;
  };
}
