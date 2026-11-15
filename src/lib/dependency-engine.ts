import { DependencyValidationResult, DependencyAdvisory } from "@/types/offer-builder";

export interface DependencyContext {
  hasModernWebsite?: boolean;
  hasActivePaidAds?: boolean;
  hasExistingCrm?: boolean;
  hasDedicatedWhatsAppApiNumber?: boolean;
  hasDnsAccess?: boolean;
}

/**
 * Authoritative Server-Side Dependency & Business Rules Engine
 * Evaluates architectural compatibility and returns contextual advisories.
 *
 * CRITICAL RULE: Recommendations are STRICTLY ADVISORY unless an explicitly
 * approved hard prerequisite blocks execution. The system NEVER automatically
 * adds paid services to a client's scope.
 */
export function validateOfferDependencies(
  selectedServiceSlugs: string[],
  context: DependencyContext = {}
): DependencyValidationResult {
  const slugs = new Set(selectedServiceSlugs);
  const advisories: DependencyAdvisory[] = [];
  const blockingErrors: Array<{ ruleCode: string; message: string }> = [];

  // RULE 1: Meta Ads -> Landing Page / Website
  if (slugs.has("meta-ads")) {
    const hasDestination = slugs.has("landing-pages") || slugs.has("nextjs-websites") || context.hasModernWebsite === true;
    if (!hasDestination) {
      advisories.push({
        ruleCode: "DEP-ADS-LP",
        triggerServiceSlug: "meta-ads",
        title: "Dedicated Conversion Landing Page Recommended",
        message:
          "Paid Meta Ads traffic directed to slow or generic pages suffers higher drop-off. We strongly recommend pairing Meta Ads with a high-speed Conversion Landing Page.",
        suggestedServiceSlug: "landing-pages",
        severity: "recommendation",
        isBlocking: false,
      });
    }
  }

  // RULE 2: Google Search PPC -> High Quality Score Landing Page
  if (slugs.has("google-search-ppc")) {
    const hasDestination = slugs.has("landing-pages") || slugs.has("nextjs-websites") || context.hasModernWebsite === true;
    if (!hasDestination) {
      advisories.push({
        ruleCode: "DEP-GOOGLE-LP",
        triggerServiceSlug: "google-search-ppc",
        title: "High-Relevance Landing Page Recommended for Quality Score",
        message:
          "Google Ads costs per click are lower when your landing page closely matches your search keywords. A dedicated landing page can reduce CPC by up to 30%.",
        suggestedServiceSlug: "landing-pages",
        severity: "recommendation",
        isBlocking: false,
      });
    }
  }

  // RULE 3: TikTok Ads -> UGC or Short-Form Video Assets
  if (slugs.has("tiktok-performance-ads")) {
    const hasCreative = slugs.has("short-form-video-reels") || slugs.has("ugc-creator-ads") || slugs.has("high-ctr-ad-creatives");
    if (!hasCreative) {
      advisories.push({
        ruleCode: "DEP-TIKTOK-CREATIVE",
        triggerServiceSlug: "tiktok-performance-ads",
        title: "Native Short-Form Video Creatives Recommended",
        message:
          "TikTok algorithms prioritize authentic creator-style vertical video. Running static ads on TikTok significantly depresses engagement.",
        suggestedServiceSlug: "ugc-creator-ads",
        severity: "recommendation",
        isBlocking: false,
      });
    }
  }

  // RULE 4: CRM Pipeline -> Duplication Check
  if (slugs.has("crm-pipeline")) {
    if (context.hasExistingCrm === true) {
      advisories.push({
        ruleCode: "DEP-CRM-DUP",
        triggerServiceSlug: "crm-pipeline",
        title: "Existing CRM Detected - Webhook Integration Scope",
        message:
          "Since you already have an active CRM, WATECH will adjust the deliverable from a fresh CRM build to custom API & webhook synchronization, avoiding duplicate software fees.",
        severity: "recommendation",
        isBlocking: false,
      });
    }
  }

  // RULE 5: WhatsApp AI Qualification Bot -> Dedicated Clean Phone Number
  if (slugs.has("whatsapp-ai-bot")) {
    if (context.hasDedicatedWhatsAppApiNumber === false) {
      advisories.push({
        ruleCode: "DEP-WABA-PHONE",
        triggerServiceSlug: "whatsapp-ai-bot",
        title: "Dedicated Phone Number Required for Official Meta Cloud API",
        message:
          "The official Meta Cloud API requires a clean SIM or virtual number not linked to standard mobile WhatsApp. WATECH provides full migration support during onboarding.",
        severity: "warning",
        isBlocking: false,
      });
    }
  }

  // RULE 6: Meta CAPI -> Domain DNS Admin Access
  if (slugs.has("meta-capi")) {
    if (context.hasDnsAccess === false) {
      advisories.push({
        ruleCode: "DEP-CAPI-DNS",
        triggerServiceSlug: "meta-capi",
        title: "Domain DNS Access Needed for CAPI Verification",
        message:
          "Server-side event deduplication requires adding a DNS TXT verification record to prove domain ownership in Meta Business Portfolio.",
        severity: "warning",
        isBlocking: false,
      });
    }
  }

  // RULE 7: Next.js Corporate Website -> Domain Ownership Check
  if (slugs.has("nextjs-websites")) {
    advisories.push({
      ruleCode: "DEP-WEB-DOMAIN",
      triggerServiceSlug: "nextjs-websites",
      title: "Domain Registration & Brand Text",
      message:
        "If you do not already own a domain name (.com / .com.pk), WATECH can register it at direct cost (~PKR 3,500/yr). High-speed cloud hosting on Vercel is included.",
      severity: "recommendation",
      isBlocking: false,
    });
  }

  // RULE 8: n8n Workflow Automation -> App API Compatibility
  if (slugs.has("n8n-automation")) {
    advisories.push({
      ruleCode: "DEP-N8N-SYNC",
      triggerServiceSlug: "n8n-automation",
      title: "Third-Party App API Verification",
      message:
        "n8n automations connect Meta Ads, Google Sheets, WhatsApp, and most modern cloud software. Custom desktop software may require specialized database export connectors.",
      severity: "recommendation",
      isBlocking: false,
    });
  }

  // RULE 9: Custom Web Applications -> Discovery Prerequisite
  if (slugs.has("custom-software")) {
    advisories.push({
      ruleCode: "DEP-SW-DISCOVERY",
      triggerServiceSlug: "custom-software",
      title: "Complimentary Architecture Discovery Session Included",
      message:
        "Custom enterprise web software requires a dedicated technical discovery session with our Lead Architect to evaluate database schemas and role permissions before development.",
      severity: "recommendation",
      isBlocking: false,
    });
  }

  return {
    isValid: blockingErrors.length === 0,
    advisories,
    blockingErrors,
  };
}
