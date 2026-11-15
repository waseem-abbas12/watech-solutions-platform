# WATECH CUSTOMER EXPERIENCE & UI/UX WIREFRAME SPECIFICATION
## Comprehensive Screen-by-Screen Wireframes, Interaction Architecture & Component Hierarchies
**Document ID:** `WATECH_UX_UI_WIREFRAME_SPECIFICATION.md`  
**Version:** 1.0 — Architecture & Specification Phase  
**Auditing Council:** Principal UX Architect, Senior Product Designer, Customer Psychology Specialist, CRO Expert, Customer Journey Designer, Interaction Designer, Accessibility Specialist, Frontend Architecture Consultant.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/`  
**Status:** Strictly Wireframe & Interaction Specification (Zero Website Code Modified).

---

## 1. DESIGN TOKENS & 60-30-10 PALETTE APPLICATION

In accordance with strict brand preservation rules, all UI components, wireframes, and interaction states use **ONLY** the verified existing WATECH design tokens:

- **60% Dominant Canvas:** Pure White (`#FFFFFF`) / Slate-50 (`#F8FAFC`) for day mode; Slate-950 (`#020617`) for dark mode immersive containers.
- **30% Structural Hierarchy:** Slate-900 (`#0F172A`) for primary headings, Slate-700/600 (`#334155`/`#475569`) for body text, Slate-200 (`#E2E8F0`) for borders, Slate-800 (`#1E293B`) for elevated dark cards.
- **10% Semantic Accent Intentions:**
  - `Electric Blue (#2563EB):` Services, software engineering, primary CTA actions, active selection rings, and progress indicators.
  - `Emerald Green (#16A34A):` Verified trust badges, ROI outcomes, property/land wealth, positive delta indicators.
  - `Warm Amber (#D97706):` Craftsmanship, physical showroom anchors, attention callouts.
  - `Vibrant Orange (#EA580C):` Emergency triage callouts, telephone dispatch, commission networks.

---

# MODULE 1 — READY-MADE OFFERS EXPERIENCE

```mermaid
flowchart TD
    Header["Stage Selector Tabs: Launch | Build | Grow (Popular) | Scale | Enterprise"] --> Grid["3-Column Responsive Package Grid"]
    Grid --> Card1["Launchpad Foundation<br/>(One-Time Setup)"]
    Grid --> Card2["Predictable Inbound Growth<br/>[FEATURED] (Ads + CAPI + Landing Page)"]
    Grid --> Card3["OmniSync Scale<br/>(Full Ads + WhatsApp AI + CRM)"]
    Grid --> DetailsDrawer["Expandable Deliverable & Exclusion Drawer"]
    DetailsDrawer --> ActionRow["Primary: 'Choose Program' | Secondary: 'Customize in Builder'"]
```

### 1.1 Package Card Structural Wireframe
```text
+-----------------------------------------------------------------------+
| [STAGE BADGE: e.g. STAGE 3 - GROW]         [POPULAR BADGE: #2563EB]   |
| Package Title: Predictable Inbound Growth™                           |
| Tagline: "Turn ad spend into daily verified phone calls and sales"    |
+-----------------------------------------------------------------------+
| IDEAL FOR:                                                            |
| Established businesses needing predictable, scalable customer flow.   |
|                                                                       |
| PRIMARY PROBLEM SOLVED:                                               |
| Wasted ad spend on boosted posts with zero verified buyer leads.     |
+-----------------------------------------------------------------------+
| KEY OUTCOMES:                                                         |
| [✓] Daily stream of verified buyer inquiries on WhatsApp             |
| [✓] Server-side Meta CAPI tracking (100% data recovery)               |
| [✓] Dedicated high-converting Next.js landing page                    |
+-----------------------------------------------------------------------+
| INCLUDED DELIVERABLES (Expandable Accordion - 8 Items):                |
| • Meta (FB/IG) & TikTok Paid Ads Management                          |
| • Google Search & Maps High-Intent PPC                                |
| • 12x High-CTR Monthly Ad Banners + 4x UGC Video Hooks                |
| • Weekly Bid Pacing & Negative Keyword Scrubbing                      |
+-----------------------------------------------------------------------+
| EXCLUDED (Scope Firewall):                                            |
| [✕] Manual telecalling by agency (handled by client sales team)       |
| [✕] Custom enterprise ERP software development                       |
+-----------------------------------------------------------------------+
| TRANSPARENT PRICING BREAKDOWN:                                        |
| Setup & Architecture:   Fixed One-Time Fee                            |
| Monthly Agency Retainer: Structured Base Management Fee               |
| Third-Party Media Spend: Paid directly by client to Meta/Google      |
+-----------------------------------------------------------------------+
| [ PRIMARY CTA: CHOOSE PROGRAM → ]  (Direct WhatsApp / Proposal Flow)  |
| [ SECONDARY: Customize in Builder ⚙ ] (Loads into Route B Builder)    |
+-----------------------------------------------------------------------+
```

### 1.2 The Five Package Specifications
1. **Launchpad Foundation™:**
   - *Headline:* "Establish Immediate Digital Authority & Legal Business Credibility"
   - *Target:* Pre-revenue startups, solo builders, newly registered real estate consultants.
   - *Outcome:* Live high-speed single-page Next.js web presence + Verified Google Map listing.
2. **Digital Authority Build™:**
   - *Headline:* "A World-Class Digital Home Engineered for Sub-Second Speed & Search Ranking"
   - *Target:* Established companies with weak/embarrassing websites losing deals to rivals.
   - *Outcome:* Custom 8-page Next.js 16 web application + Google Core Web Vitals 90+ score.
3. **Predictable Inbound Growth™ [FEATURED]:**
   - *Headline:* "Predictable Inbound Demand Generation with Server-Side Attribution"
   - *Target:* Companies with a working website suffering from feast-or-famine lead droughts.
   - *Outcome:* Daily stream of phone-verified buyer leads across Meta, Google, and TikTok.
4. **OmniSync Scale™:**
   - *Headline:* "End-to-End Sales Automation: Paid Traffic Meets 24/7 WhatsApp AI & CRM"
   - *Target:* Fast-scaling teams with 5–25 reps drowning in uncontacted leads and sales chaos.
   - *Outcome:* Sub-30s WhatsApp AI qualification bot + multi-stage sales CRM pipeline.
5. **Market Monopoly Enterprise™:**
   - *Headline:* "Bespoke Enterprise Software, Partner Portals & Regional Category Dominance"
   - *Target:* Large developers, multi-branch retailers, national manufacturers, and exporters.
   - *Outcome:* Custom web application + dealer commission portal + recruitment marketing funnels.

---

# MODULE 2 — MAKE YOUR OWN OFFER BUILDER

```mermaid
flowchart LR
    subgraph DesktopSplit ["Split-View Builder Layout"]
        Left["65% Left Canvas: Category Tabs & Configurator Cards"]
        Right["35% Right Dock: Sticky Real-Time Price & Scope Dock"]
    end
    Left --> Config["Deliverable Toggles, Quantity Steppers, Add-ons"]
    Config --> Rules["Conditional Diagnostic Question Prompt"]
    Rules --> Right
    Right --> CTA["[Submit Custom Offer Blueprint →]"]
```

### 2.1 Component Hierarchy & Layout Wireframe
```text
+--------------------------------------------------------------------------------------------------+
| HEADER: WATECH Interactive Offer Builder | Mode: [Blank Canvas] [Load Package Template ▾]        |
| Progress: (1) Select Services  ━━●━━  (2) Configure Scope  ━━━━━  (3) Review & Submit           |
+------------------------------------------------------------------+-------------------------------+
| CATEGORY NAVIGATION (Horizontal Sticky Pill Bar):                | STICKY OFFER SUMMARY DOCK     |
| [All] [Strategy] [Branding] [Ads] [Web] [SEO] [AI] [CRM] [Tech]   |                               |
+------------------------------------------------------------------+ Total Services: 3 Selected    |
| ACTIVE CATEGORY: PAID ADVERTISING                                |                               |
|                                                                  | [✓] Meta Ads (Standard Tier)  |
| +--------------------------------------------------------------+ | [✓] Next.js Landing Page      |
| | [ ] Meta Ads Performance Engine                              | | [✓] WhatsApp AI Bot (<30s)    |
| |     Tier: ( ) Basic  (•) Standard  ( ) Aggressive            | |                               |
| |     Target Ad Spend: [ PKR 150,000 / mo ▾ ]                  | | ----------------------------- |
| |     Includes: CAPI, 12 Ad Banners, Bi-Weekly Reporting       | | PRICING BREAKDOWN:            |
| |     [x] Add-on: 4x Short-Form UGC Video Hooks                | | • One-Time Setup:             |
| +--------------------------------------------------------------+ |   PKR [Calculated]            |
|                                                                  | • Monthly Retainer:           |
| +--------------------------------------------------------------+ |   PKR [Calculated]            |
| | [✓] Conversion Landing Pages                                 | | • Pass-Through Ad Spend:      |
| |     Quantity: [ - ]  1  [ + ] Pages                          | |   PKR 150,000 (To Meta)       |
| |     Includes: Sub-2s speed, WhatsApp routing, Mobile form    | |                               |
| +--------------------------------------------------------------+ | Estimated Delivery: 18 Days   |
|                                                                  |                               |
| +--------------------------------------------------------------+ | [ CONFIRM & DISPATCH → ]      |
| | [✓] 24/7 WhatsApp AI Qualification Bot                       | | [ Save Draft Link 💾 ]        |
| |     Language: [•] Urdu + English  ( ) English Only           | +-------------------------------+
| |     Includes: Meta Cloud API green tick guidance             |                                 |
| +--------------------------------------------------------------+                                 |
+--------------------------------------------------------------------------------------------------+
```

### 2.2 System UI States
- **Empty State:** Clean prompt: *"Select services from the left canvas or choose a Ready-Made Package to start customizing."*
- **Active Selection State:** Selected cards display a vivid `#2563EB` border, active checkmark, and expanded deliverable options.
- **Dependency Advisory State:** Non-intrusive amber-bordered banner above the selection: *"Meta Ads works 3x better with a Dedicated Landing Page. Would you like to include one?"*
- **Loading State:** Smooth skeleton card pulse using existing Tailwind slate-100/800 tokens.
- **Error State:** Red/Rose validation alert preventing submission if contact WhatsApp number is invalid.

---

# MODULE 3 — DYNAMIC CUSTOMER QUESTIONS (CONDITIONAL ADVISORY)

```mermaid
sequenceDiagram
    participant User
    participant Builder as Offer Builder UI
    participant Rules as Dependency Engine

    User->>Builder: Selects "Meta Performance Ads"
    Builder->>Rules: Evaluate prerequisites
    Rules-->>Builder: Missing Landing Page & Tracking
    Builder->>User: Displays Contextual Question: "Do you have a dedicated landing page?"
    alt User clicks "No"
        Builder->>User: Shows recommendation: "Add Next.js High-Speed Landing Page"
        User->>Builder: Accepts recommendation with 1-click
    else User clicks "Yes"
        Builder->>User: Prompts: "Enter existing URL for complimentary speed audit"
    end
```

### 3.1 Conditional Question Specifications

#### Rule 1: Meta Ads → Landing Page & Tracking
- **Trigger:** Selection of `Meta Ads (E.1)` or `TikTok Ads (E.3)`.
- **Question:** *"Where will your ad traffic be directed?"*
- **Options:**
  - A. *"We already have a fast, high-converting landing page."* → Action: Prompt for URL; skip upsell; add free tracking audit.
  - B. *"We only have a social page or generic homepage."* → Action: Trigger recommendation for *Conversion Landing Page (F.2)*.
  - C. *"Directly into WhatsApp Business."* → Action: Trigger recommendation for *WhatsApp AI Bot (J.1)*.

#### Rule 2: CRM Implementation → Existing System Check
- **Trigger:** Selection of `CRM & Sales Pipeline (I.1)`.
- **Question:** *"Do you currently use an active CRM platform?"*
- **Options:**
  - A. *"Yes (HubSpot, Zoho, Salesforce, etc.)."* → Action: Switch service scope from *New Setup* to *API Integration & Workflow Sync*.
  - B. *"No, we use WhatsApp, notebooks, and Excel."* → Action: Recommend standard turnkey *WATECH Multi-Stage Sales Pipeline*.

#### Rule 3: Custom Software → Scope Discovery Mini-Gate
- **Trigger:** Selection of `Custom Web Applications (K.1)` or `Internal Portals`.
- **Question:** *"What is the primary operational objective of this software?"*
- **Options:**
  - A. Dealer/Partner commission tracking.
  - B. Multi-branch inventory & order management.
  - C. Client self-service portal.
- **System Action:** Displays **`[CUSTOM QUOTE REQUIRED — DISCOVERY]`** badge; collects 3 bullet points; schedules senior architect discovery call.

---

# MODULE 4 — HELP ME CHOOSE (60-SECOND GUIDED DIAGNOSTIC)

```mermaid
flowchart TD
    Q1["1. Business Type<br/>(Real Estate, Retail, Services, Trade)"] --> Q2["2. Maturity Stage<br/>(New, 1-3 Yrs, Growing, Enterprise)"]
    Q2 --> Q3["3. Biggest Headache<br/>(No Brand, No Leads, Bad Leads, Slow Reps, Manual Ops)"]
    Q3 --> Q4["4. Existing Tech<br/>(Website, Ads, CRM, None)"]
    Q4 --> Q5["5. Investment Comfort<br/>(Foundation, Growth, Scale, Enterprise)"]
    Q5 --> RecCard["DIAGNOSTIC RECOMMENDATION CARD<br/>Matched Package + Clear 'Why' + 1-Click Customize"]
```

### 4.1 Recommendation Screen Wireframe
```text
+-----------------------------------------------------------------------+
| DIAGNOSTIC RESULT: WE RECOMMEND                                       |
| [ PROGRAM MATCH: PREDICTABLE INBOUND GROWTH™ ]                        |
+-----------------------------------------------------------------------+
| WHY THIS IS RECOMMENDED FOR YOU:                                      |
| You indicated that your business has an established product and a     |
| team, but your single biggest bottleneck is a lack of consistent,     |
| qualified buyer inquiries. Boosting social posts has burned money.    |
|                                                                       |
| WHAT THIS ADDRESSES IMMEDIATELY:                                      |
| • Eliminates unmonitored ad waste via server-side Meta CAPI tracking  |
| • Pours high-intent traffic into a dedicated mobile landing page      |
| • Delivers verified WhatsApp leads directly to your sales staff       |
+-----------------------------------------------------------------------+
| SUGGESTED NEXT ACTIONS:                                               |
| [ ACCEPT THIS RECOMMENDATION & PROCEED → ]                             |
| [ Open in Offer Builder to Modify Deliverables ⚙ ]                    |
| [ Retake 60-Second Diagnostic ↺ ]                                     |
+-----------------------------------------------------------------------+
```

---

# MODULE 5 — CUSTOMER JOURNEY SCREENS

### Journey Flow Matrix

| Journey | Entry Screen | Problem Agitation | Discovery / Evaluation | Offer Selection | Review & Submission | Post-Submission Experience |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A. New Business** | Homepage Hero Triage | *"Starting out? Avoid agency retainer traps."* | Views Launchpad Foundation Package | Selects Launchpad (One-Time) | Reviews fixed price & scope exclusions | Instant WhatsApp welcome & onboarding checklist |
| **B. Needs Leads** | `/agency` High-ROAS Hub | *"Tired of boosted posts that yield zero calls?"* | Interacts with live Ad Spend ROI Calculator | Selects Predictable Inbound Growth | Reviews transparent retainer + ad spend bucket | Strategy audit call booked via WhatsApp |
| **C. Weak Conversion** | `/services/growth-audit` | *"Traffic arriving but nobody calling back?"* | Reads Case Study on Meta CAPI & Mobile Speed | Adds Landing Page + CAPI in Offer Builder | Inspects 3-bucket cost breakdown | Forensic CAPI & Funnel Audit dispatched |
| **D. Needs Automation** | Systems Architecture Hub | *"Sales reps taking 3 hours to call leads?"* | Live interactive WhatsApp AI Bot demo | Selects OmniSync Scale (AI + CRM) | Reviews setup fee & Meta API usage terms | Custom n8n workflow discovery session |
| **E. Single Service** | `/services/meta-capi` | *"iOS 14+ is blinding your Meta Pixel."* | Reads technical CAPI specifications | Single Service Builder Mode | Flat-fee checkout review | Technical setup credentials request guide |
| **F. Full System** | `/programs` Overview | *"The Coordination Problem: 5 freelancers failing you."* | 5-stage 360° Growth System diagram | Selects OmniSync Scale or Enterprise | Comprehensive multi-phase roadmap review | Executive war room onboarding with CEO |
| **G. Unsure Visitor** | Diagnostic Banner | *"Not sure where your growth is stuck?"* | Takes 5-step 'Help Me Choose' quiz | Accepts algorithmic recommendation | Reviews recommended package | Diagnostic summary sent to client WhatsApp |

---

# MODULE 6 — MOBILE-FIRST EXPERIENCE

```text
MOBILE VIEWPORT (390px Width):
+-----------------------------------+
| [=] WATECH            (•) UR | EN |
+-----------------------------------+
| Interactive Offer Builder         |
| Step 2 of 3: Configure Services   |
| [==== Progress Bar 66% ====]      |
+-----------------------------------+
| [✓] Meta Ads Performance          |
|     Tier: Standard                |
|     Budget: PKR 150k/mo           |
|     [ Change Options ▾ ]          |
+-----------------------------------+
| [✓] Next.js Landing Page          |
|     1 Page · Mobile-First         |
|     [ Remove Item ✕ ]             |
+-----------------------------------+
| [ + Add More Services From List ] |
+-----------------------------------+
|                                   |
| (Scrollable Content Canvas)       |
|                                   |
+-----------------------------------+
| STICKY MOBILE BOTTOM DRAWER:      |
| 2 Items Selected · PKR [Est. Fee] |
| [ VIEW BREAKDOWN ▴ ] [ SUBMIT → ] |
+-----------------------------------+
```

### Mobile UX Directives:
1. **Thumb-Zone Optimization:** The primary `[SUBMIT →]` action and the drawer toggle `[VIEW BREAKDOWN ▴]` are anchored inside the natural bottom 15% thumb zone.
2. **Expandable Sheet Drawer:** Tapping `VIEW BREAKDOWN` slides up a native-feeling modal bottom-sheet showing One-Time, Monthly, and Third-Party Pass-Through expenses.
3. **Touch Targets:** All checkbox, radio, and quantity stepper targets are strictly >48px in height and width to prevent mobile mis-clicks.

---

# MODULE 7 — EXISTING WEBSITE INTEGRATION TOUCHPOINTS

To maintain clean separation between the Business Growth Platform and existing marketplace assets:

1. **Homepage (`src/app/page.tsx`):**
   - Insert the **ChoiceAir-Style 2-Path Gateway** directly beneath the hero:
     - `Path A [Business Owners]:` *"Scale Your Business — Growth Programs & Tech Engine"* (links to `/programs`).
     - `Path B [Buyers & Investors]:` *"Explore Verified Sectors — Real Estate & Chinioti Craft"* (links to `/real-estate` and `/furniture`).
2. **Services Hub (`src/app/services/page.tsx`):**
   - Add top persistent banner: *"Want a customized growth bundle? Launch the Interactive Offer Builder →"* (links to `/offer-builder`).
3. **Free Business Tools (`src/app/tools/page.tsx`):**
   - Add contextual sticky footer ribbon to individual calculators:
     - On Real Estate ROI Calculator: *"Want our team to deliver these projected leads? Explore Predictable Inbound Growth™ →"*
     - On Ad Spend Calculator: *"Get our CAPI specialists to audit your tracking today →"*
4. **Existing Marketplaces (`/real-estate`, `/furniture`, `/events`):**
   - Retain complete isolated visual identity and independent customer funnels. Add subtle footer authority badge: *"Powered by WATECH Multi-Sector Tech Infrastructure"*.

---
*End of Wireframe Specification.*
