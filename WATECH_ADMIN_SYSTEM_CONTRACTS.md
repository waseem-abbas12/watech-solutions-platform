# WATECH ADMIN SYSTEM CONTRACTS
## Administrative Control Surfaces, Role-Based Access Control & End-to-End Data Flow Diagrams
**Document ID:** `WATECH_ADMIN_SYSTEM_CONTRACTS.md`  
**Version:** 1.0 — Architecture & Contract Phase  
**Auditing Council:** Senior Operations Architect, Security Consultant, Full-Stack Next.js Engineer.  
**Target Platform:** WATECH Solutions — `https://waseemabbas.online/admin`  
**Status:** Strictly Architectural Contract (Zero Code Modified, Zero Admin Interfaces Altered).

---

## 1. ROLE-BASED ACCESS CONTROL (RBAC) MATRIX

WATECH’s administrative capabilities are partitioned across 4 distinct security tiers:

| Administrative Module | SuperAdmin (Waseem Abbas) | Senior Strategist | Account Manager | Support Staff |
| :--- | :---: | :---: | :---: | :---: |
| **Service & Category Manager** | Full CRUD | Read-Only | Read-Only | No Access |
| **Pricing & Margin Engine** | Full Override | Read-Only | Read-Only | No Access |
| **Dependency Rules Manager** | Full CRUD | Edit Rules | Read-Only | No Access |
| **Offer Review Pipeline** | Full Access | Review & Score | View Assigned | View Status |
| **Quotation Creation & Approval** | Final Sign-off | Draft Quotes | View Quotes | No Access |
| **Customer Database (CRM)** | Full Access | Full Access | Edit Assigned | View Assigned |
| **Financial & Profit Analytics** | Full Access | Restricted | No Access | No Access |

---

## 2. THE SIX CORE ARCHITECTURAL DATA FLOWS (MERMAID)

### Flow 1: Catalogue Retrieval Flow
```mermaid
sequenceDiagram
    participant Browser as Client Browser
    participant Edge as Next.js 16 Edge Cache
    participant Server as Server Action
    participant DB as Cloud Firestore

    Browser->>Edge: GET /api/services/catalogue
    alt Edge Cache Hit (Within 1 Hour)
        Edge-->>Browser: Return Cached JSON (0ms Firestore Read)
    else Edge Cache Miss
        Edge->>Server: fetchCatalogue()
        Server->>DB: Query 'services' WHERE isActive == true
        DB-->>Server: Return Documents
        Server-->>Edge: Cache & Return
        Edge-->>Browser: Render Service Grid
    end
```

### Flow 2: Offer Creation Flow (Client-Side)
```mermaid
sequenceDiagram
    participant User as Customer
    participant UI as Offer Builder UI
    participant Reducer as Offer State Reducer
    participant Storage as LocalStorage

    User->>UI: Selects "Meta Ads" + "Standard Tier"
    UI->>Reducer: Dispatch TOGGLE_SERVICE_SELECTION
    Reducer->>Reducer: Compute State & Update configuredItems
    Reducer->>Storage: Debounced Auto-Save (500ms)
    Reducer-->>UI: Re-render Card with Active Ring & Checkmark
```

### Flow 3: Dynamic Dependency Evaluation Flow
```mermaid
sequenceDiagram
    participant Reducer as Offer State
    participant Engine as Dependency Rule Engine
    participant UI as Advisory Banner UI

    Reducer->>Engine: Evaluate State against active dependency_rules
    Engine->>Engine: Match: Meta Ads selected, Landing Page absent
    Engine-->>Reducer: Trigger Advisory: "RULE-ADS-LP"
    Reducer-->>UI: Display non-blocking contextual recommendation
```

### Flow 4: Authoritative Pricing Calculation Flow
```mermaid
sequenceDiagram
    participant UI as Builder UI
    participant Action as calculatePricingAction()
    participant PricingEngine as Server Pricing Engine

    UI->>Action: Post Selected Slugs, Options, Quantities
    Action->>PricingEngine: Authoritative Calculation
    PricingEngine->>PricingEngine: Compute One-Time + Monthly Retainer + Media Spend
    PricingEngine-->>Action: Signed Calculation Result
    Action-->>UI: Update Pricing Summary Dock (Zero client tampering)
```

### Flow 5: Offer Submission Flow
```mermaid
sequenceDiagram
    participant User as Customer
    participant Server as Next.js Server Action
    participant DB as Cloud Firestore
    participant n8n as n8n Webhook / WhatsApp Bot

    User->>Server: Submit Offer (Idempotency Key, Items, Phone)
    Server->>Server: Validate E.164 Phone & Non-Empty Selection
    Server->>DB: Insert into 'custom_offers' (Status: 'submitted')
    Server->>n8n: Trigger Event: NEW_OFFER_SUBMISSION
    n8n->>n8n: Alert CEO Waseem Abbas WhatsApp Desk
    Server-->>User: Return Offer Reference ID & WhatsApp Deep Link
```

### Flow 6: Admin Quotation Workflow
```mermaid
sequenceDiagram
    participant Admin as Senior Strategist / Admin
    participant Dashboard as Admin Pipeline Dashboard
    participant DB as Cloud Firestore
    participant Client as Customer WhatsApp

    Admin->>Dashboard: Inspect Offer "WAT-OFFER-2026-8941"
    Admin->>Dashboard: Confirm Deliverable Scope & Generate Proposal
    Dashboard->>DB: Create 'quotations' document (Status: 'dispatched')
    Dashboard->>DB: Update 'custom_offers' -> 'quotation_sent'
    Dashboard->>Client: Send Encrypted Proposal Link via WhatsApp
    Client->>Dashboard: Client accepts terms digitally
    Dashboard->>DB: Update 'quotations' -> 'accepted'
    Dashboard->>Admin: Alert: Deposit Invoice Ready for Issuance
```

---
*End of Admin System Contracts & Data Flows.*
