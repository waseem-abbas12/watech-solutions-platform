# WATECH FRONTEND COMPONENT ARCHITECTURE
## Next.js 16 App Router Component Boundaries, Server/Client Separation & State Topology
**Document ID:** `WATECH_FRONTEND_COMPONENT_ARCHITECTURE.md`  
**Version:** 1.0 — Architecture & Contract Phase  
**Auditing Council:** Senior Frontend Architect, Next.js 16 Specialist, React 19 Performance Lead.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Architectural Blueprint (Zero Code Modified, Zero Components Created).

---

## 1. SERVER VS. CLIENT COMPONENT BOUNDARY PHILOSOPHY

In strict accordance with the Next.js 16 App Router best practices established in `GEMINI.md`:
- **Server Components by Default:** Page shells, static layout wrappers, category directory displays, and SEO meta tags are executed on the server. They ship zero JavaScript to the client, guaranteeing instant First Contentful Paint (FCP).
- **Client Components (`'use client'`) Isolated to Interactive Islands:** Only elements requiring Framer Motion animations, interactive quantity steppers, local state reducers, or form input validations use `'use client'`.
- **Zero Client Hydration Bloat:** Heavy computation (e.g., recursive dependency trees and server pricing calculations) is offloaded to Server Actions and API routes.

```mermaid
flowchart TD
    subgraph ServerShell ["Server Component Layer (0kB Client JS)"]
        Page["src/app/offer-builder/page.tsx (Server Component)"]
        Metadata["generateMetadata() (Dynamic SEO)"]
        PreloadedCatalogue["fetchServerCatalogue() (Direct Firestore Read)"]
    end

    subgraph ClientIsland ["Interactive Client Island ('use client')"]
        BuilderRoot["<OfferBuilderContainer initialCatalogue={...} />"]
        Progress["<BuilderProgress currentStep={...} />"]
        Nav["<CategoryTabNavigator />"]
        Grid["<ServiceCategoryGrid />"]
        Dock["<StickyPricingSummaryDock />"]
        Advisory["<DependencyAdvisoryModal />"]
    end

    ServerShell -->|Hydrates initial data| ClientIsland
```

---

## 2. COMPONENT DIRECTORY & ATOMIC STRUCTURE

```
src/components/offer-builder/
├── server/
│   ├── PackageHeroServer.tsx           # Server component for static headlines
│   └── CatalogueStaticListing.tsx      # Static fallback SEO directory
│
├── client/
│   ├── OfferBuilderRoot.tsx            # Main state provider & orchestrator
│   ├── BuilderProgressBar.tsx         # Responsive 3-step indicator
│   ├── PackageSelectorPills.tsx        # Template pre-loader buttons
│   ├── CategoryTabStrip.tsx            # Horizontal sticky category pills
│   ├── ServiceCategoryGrid.tsx         # Responsive grid container
│   ├── ServiceCard.tsx                 # Atomic selection card with checkbox
│   ├── ServiceConfiguratorDrawer.tsx   # Detailed options, deliverables, add-ons
│   ├── DependencyQuestionCard.tsx      # Conditional diagnostic prompt card
│   ├── RecommendationBanner.tsx        # Non-intrusive advisory banner
│   ├── StickyPricingSummaryDock.tsx    # 3-bucket cost tracker dock
│   ├── OfferReviewModal.tsx            # Full pre-submission review
│   └── OfferSubmissionForm.tsx         # Contact validation & WhatsApp trigger
│
└── diagnostic/
    ├── HelpMeChooseWizard.tsx          # 60-Second guided diagnostic wizard
    ├── DiagnosticQuestionStep.tsx      # Atomic multi-choice step
    └── RecommendationResultCard.tsx    # Diagnostic outcome & customizer CTA
```

---

## 3. COMPONENT INTERFACES & PROPS SPECIFICATION

### 3.1 `<OfferBuilderRoot />` (Client Boundary)
- **Role:** High-level state orchestrator wrapping the Offer Context Provider.
- **Props:**
  ```typescript
  interface OfferBuilderRootProps {
    initialCategories: ServiceCategory[];
    initialPackages: Package[];
    initialDependencyRules: DependencyRule[];
    preloadedPackageSlug?: string; // If navigated via /offer-builder?package=predictable-growth
  }
  ```

### 3.2 `<ServiceCard />` (Client Component)
- **Role:** The atomic tile representing a service. Handles toggle selection and visual elevation.
- **Props:**
  ```typescript
  interface ServiceCardProps {
    service: Service;
    isSelected: boolean;
    configuredOptionId?: string;
    configuredQuantity: number;
    hasActiveWarning: boolean;
    onToggleSelect: (serviceId: string) => void;
    onOpenConfigurator: (serviceId: string) => void;
  }
  ```
- **Styling Rules:**
  - Inactive: `bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800`
  - Active: `border-[#2563EB] ring-2 ring-[#2563EB]/20 bg-blue-50/10`

### 3.3 `<DependencyQuestionCard />` (Client Component)
- **Role:** Renders conditional questions when a prerequisite is triggered.
- **Props:**
  ```typescript
  interface DependencyQuestionCardProps {
    rule: DependencyRule;
    currentAnswer?: string;
    onSelectAnswer: (ruleCode: string, answerKey: string) => void;
    onDismiss: (ruleCode: string) => void;
  }
  ```

### 3.4 `<StickyPricingSummaryDock />` (Client Component)
- **Role:** Omnipresent calculation summary anchored to the right column on desktop and bottom sheet on mobile.
- **Props:**
  ```typescript
  interface StickyPricingSummaryDockProps {
    oneTimeTotal: number | "requires_discovery";
    monthlyRetainerTotal: number | "requires_discovery";
    thirdPartyAdSpendText: string;
    itemCount: number;
    estimatedDeliveryDays: number;
    isCalculating: boolean;
    onProceedToReview: () => void;
  }
  ```

### 3.5 `<HelpMeChooseWizard />` (Client Component)
- **Role:** The 5-step guided diagnostic experience.
- **Props:**
  ```typescript
  interface HelpMeChooseWizardProps {
    onCompleteDiagnostic: (matchedPackageSlug: string, userAnswers: Record<string, string>) => void;
    onCancel: () => void;
  }
  ```

---

## 4. REUSABILITY STRATEGY WITH EXISTING COMPONENTS

The new offer architecture actively reuses verified existing components in `src/components/`:
1. **`Navbar` (`src/components/common/navbar.tsx`):** Unmodified, housing the top link to `/offer-builder` under "Digital Agency".
2. **`SiteShell` (`src/components/common/site-shell.tsx`):** Provides the consistent master container and language context.
3. **`RealEstateRoiCalculator` (`src/components/common/real-estate-roi-calculator.tsx`):** Reused directly as an embedded interactive widget inside the Ad Spend configurator options.
4. **`LanguageSwitcher` (`src/components/common/language-switcher.tsx`):** Seamless multi-language toggling across English, Urdu, and Roman Urdu.
5. **`MobileBottomNav` (`src/components/common/mobile-bottom-nav.tsx`):** Coexists cleanly; the Offer Builder sticky summary drawer gracefully stacks above the bottom navigation bar.

---
*End of Frontend Component Architecture Specification.*
