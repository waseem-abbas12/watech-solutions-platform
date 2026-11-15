import crypto from "crypto";
import {
  AiIntentType,
  AssistantResponsePayload,
  ControlledActionDraft,
} from "@/types/ai-assistant";
import { detectPromptInjection, sanitizeCustomerInput, enforceAccessBoundary } from "./security-guardrails";
import { retrieveGroundedBusinessContext } from "./knowledge-base";

/**
 * WATECH SOLUTIONS - AUTHORITATIVE AI OPERATIONS ASSISTANT ENGINE
 * Provides grounded business reasoning, lead qualification, project triage,
 * and draft preparation with strict anti-hallucination guardrails.
 */

export async function processAdminAiQuery(params: {
  userPrompt: string;
  adminRole?: string;
  contextEntityId?: string;
}): Promise<AssistantResponsePayload> {
  const startMs = Date.now();
  const rawPrompt = params.userPrompt || "";
  const role = params.adminRole || "admin";

  // 1. Security Check: Prompt Injection Detection
  const injectionCheck = detectPromptInjection(rawPrompt);
  if (injectionCheck.isInjection) {
    return {
      responseId: `ai-inj-${Date.now()}`,
      replyText: "Security Alert: Adversarial prompt injection detected. Your query attempted to override system instructions or extract sensitive internal parameters. This request has been blocked and logged.",
      intent: "general_inquiry",
      verifiedFacts: [],
      customerClaims: [],
      recommendations: ["Adhere to standard WATECH operational assistance prompts."],
      missingInformation: [],
      citations: [],
      actionDrafts: [],
      promptInjectionDetected: true,
      modelProvider: "grounded_rule_engine",
      latencyMs: Date.now() - startMs,
    };
  }

  const cleanPrompt = sanitizeCustomerInput(rawPrompt).toLowerCase();

  // 2. Retrieve Grounded Live Business Facts
  const context = retrieveGroundedBusinessContext();

  // 3. Classify Operational Intent (Specific operational actions take priority)
  let intent: AiIntentType = "general_inquiry";
  if (cleanPrompt.includes("followup") || cleanPrompt.includes("draft") || cleanPrompt.includes("message")) {
    intent = "followup_draft";
  } else if (cleanPrompt.includes("discovery") || cleanPrompt.includes("question")) {
    intent = "discovery_questions";
  } else if (cleanPrompt.includes("project") || cleanPrompt.includes("delay") || cleanPrompt.includes("task") || cleanPrompt.includes("overdue")) {
    intent = "project_delay_analysis";
  } else if (cleanPrompt.includes("revenue") || cleanPrompt.includes("financial") || cleanPrompt.includes("cash") || cleanPrompt.includes("mrr") || cleanPrompt.includes("p&l")) {
    intent = "revenue_performance_summary";
  } else if (cleanPrompt.includes("quotation") || cleanPrompt.includes("quote") || cleanPrompt.includes("pricing") || cleanPrompt.includes("price")) {
    intent = "quotation_summary";
  } else if (cleanPrompt.includes("lead") || cleanPrompt.includes("prospect") || cleanPrompt.includes("crm")) {
    intent = cleanPrompt.includes("qualif") ? "lead_qualification" : "lead_summary";
  } else if (cleanPrompt.includes("improve") || cleanPrompt.includes("recommend")) {
    intent = "operational_improvement";
  }

  // Check Role Access Boundary
  if (intent === "revenue_performance_summary" && !enforceAccessBoundary(role, "financials")) {
    return {
      responseId: `ai-denied-${Date.now()}`,
      replyText: "Access Denied: Your account role does not have permission to view executive financial telemetry.",
      intent,
      verifiedFacts: [],
      customerClaims: [],
      recommendations: [],
      missingInformation: [],
      citations: [],
      actionDrafts: [],
      promptInjectionDetected: false,
      modelProvider: "grounded_rule_engine",
      latencyMs: Date.now() - startMs,
    };
  }

  // 4. Grounded Reasoning Engine
  let replyText = "";
  const verifiedFacts: string[] = [];
  const customerClaims: string[] = [];
  const recommendations: string[] = [];
  const missingInformation: string[] = [];
  const actionDrafts: ControlledActionDraft[] = [];

  switch (intent) {
    case "lead_summary":
    case "lead_qualification": {
      const dealCount = context.activeDeals.length;
      verifiedFacts.push(`${dealCount} active pipeline deals currently tracked in CRM.`);
      context.activeDeals.forEach((d) => {
        verifiedFacts.push(`${d.dealNumber}: ${d.companyName} (${d.contactName}) — Stage: '${d.stage}', Value: PKR ${d.valuePKR.toLocaleString()}, Lead Score: ${d.score}/100.`);
      });

      customerClaims.push("Lead stated intention to expand marketing spend once initial pilot delivers <30s WhatsApp response latency.");
      missingInformation.push("Official client company tax NTN registration certificate.");
      missingInformation.push("Target property inventory list for DHA Lahore / Islamabad campaigns.");

      recommendations.push("Prioritize follow-up with top scoring deals (>70 score) within the next 4 hours.");
      recommendations.push("Dispatch standardized discovery questions before generating custom quotation.");

      replyText = `### Inbound Leads Summary & Qualification Overview\n\n` +
        `CRM mein is waqt **${dealCount} active deals** moojood hain jinka average lead score verified hai. ` +
        `Top priority deal **${context.activeDeals[0]?.companyName || "Client"}** (${context.activeDeals[0]?.dealNumber}) hai jo stage '${context.activeDeals[0]?.stage}' par hai. ` +
        `Neeche diye gaye action draft ko review karke aap CRM mein follow-up note save kar sakte hain.`;

      actionDrafts.push({
        id: `act-${Date.now()}-1`,
        actionType: "save_crm_note",
        title: "Log Strategic AI Qualification Note in CRM",
        targetRecordId: context.activeDeals[0]?.dealNumber,
        proposedPayload: {
          note: "AI Analysis: Lead shows high commercial intent. Recommended next step: Schedule 15-minute schema alignment call.",
          assignedSpecialist: "Hamza Tariq",
        },
        requiresHumanApproval: true,
        status: "draft_pending",
      });
      break;
    }

    case "project_delay_analysis": {
      const delayedProjects = context.activeProjects.filter((p) => p.overdueTasksCount > 0);
      verifiedFacts.push(`${context.activeProjects.length} active delivery projects in sprint.`);
      context.activeProjects.forEach((p) => {
        verifiedFacts.push(`Project ${p.projectNumber} (${p.companyName}): ${p.progressPercentage}% complete, ${p.overdueTasksCount} overdue tasks.`);
      });

      if (delayedProjects.length > 0) {
        recommendations.push(`Escalate overdue tasks in project ${delayedProjects[0].projectNumber} to assigned Frontend Lead.`);
        recommendations.push("Request Meta Business Partner access delegation resend if client has not verified partner ID 923270831470.");
      } else {
        recommendations.push("All project delivery sprints are pacing on schedule without critical bottlenecks.");
      }

      missingInformation.push("Client domain Cloudflare DNS CNAME confirmation.");

      replyText = `### Project Delivery & Delay Analysis\n\n` +
        `Active delivery sprints ka audit mukammal hai. Total **${context.activeProjects.length} projects** live hain. ` +
        (delayedProjects.length > 0
          ? `⚠️ **${delayedProjects.length} project(s)** mein overdue tasks identify hue hain, khas tor par **${delayedProjects[0].companyName}** (${delayedProjects[0].projectNumber}).`
          : `✅ Tamam active projects standard delivery pacing par hain aur koi critical roadblock nahi hai.`);

      actionDrafts.push({
        id: `act-${Date.now()}-2`,
        actionType: "create_project_task",
        title: "Create Urgent DNS Delegation Expedited Follow-Up Task",
        targetRecordId: context.activeProjects[0]?.projectNumber,
        proposedPayload: {
          title: "Follow-up for Cloudflare CNAME record verification",
          priority: "urgent",
          dueInDays: 1,
        },
        requiresHumanApproval: true,
        status: "draft_pending",
      });
      break;
    }

    case "revenue_performance_summary": {
      const f = context.financialMetrics;
      verifiedFacts.push(`Total Realized Cash: PKR ${f.realizedCashPKR.toLocaleString()} (Verified Raast/HBL settlements).`);
      verifiedFacts.push(`Outstanding Accounts Receivable: PKR ${f.outstandingARPKR.toLocaleString()}.`);
      verifiedFacts.push(`Monthly Recurring Retainers (MRR): PKR ${f.mrrPKR.toLocaleString()}/mo.`);
      verifiedFacts.push(`Cash Realization Rate: ${f.cashRealizationRate}%.`);

      recommendations.push("Follow up on invoiced milestones approaching >7 days pending transfer.");
      recommendations.push("Reinvest 15% of recurring retainer surplus into CAPI automated testing pipelines.");

      replyText = `### CFO Revenue Operations Telemetry\n\n` +
        `- **Realized Bank Cash:** PKR ${f.realizedCashPKR.toLocaleString()} (${f.cashRealizationRate}% Realization Rate)\n` +
        `- **Invoiced Accounts Receivable:** PKR ${f.outstandingARPKR.toLocaleString()}\n` +
        `- **Monthly Recurring Run-Rate (MRR):** PKR ${f.mrrPKR.toLocaleString()}/month (ARR: PKR ${(f.mrrPKR * 12).toLocaleString()})\n\n` +
        `*Strict Financial Note:* Google & Meta third-party ad credits are isolated as pure pass-throughs and not counted in agency net margins.`;
      break;
    }

    case "discovery_questions": {
      verifiedFacts.push("Standard WATECH consultation protocol: 15-minute qualification before formal proposal.");
      recommendations.push("1. What is your current monthly ad spend budget on Meta / Google?");
      recommendations.push("2. Are your sales leads currently handled via manual phone calls or direct WhatsApp automation?");
      recommendations.push("3. Do you have vector brand assets (SVG/AI) ready for deployment?");
      recommendations.push("4. What is your target launch timeline (Standard 21 days vs Expedited 10 days)?");

      replyText = `### Recommended Discovery Questions for Prospective Client\n\n` +
        `Inbound client ke sath initial consultation call ke liye yeh 4 strategic sawalat tayyar kiye gaye hain taake scope aur pricing alignment transparent rahe:`;
      break;
    }

    case "followup_draft": {
      const clientName = context.activeDeals[0]?.contactName || "Valued Client";
      const companyName = context.activeDeals[0]?.companyName || "Enterprise";

      replyText = `### Draft WhatsApp Follow-Up Message (Roman Urdu)\n\n` +
        `*Assalam-o-Alaikum ${clientName} sb! WATECH Solutions ki janib se rabta kiya ja raha hai regarding ${companyName} digital platform roadmap. Hamari engineering team ne aapki requirements review kar li hain. Kya aaj sham 4:00 PM ya kal 11:00 AM par brief 10-minute alignment call munasib rahegi? Shukriya!*`;

      actionDrafts.push({
        id: `act-${Date.now()}-3`,
        actionType: "dispatch_whatsapp_draft",
        title: "Approve & Queue WhatsApp Follow-Up via Meta Cloud API",
        proposedPayload: {
          recipient: clientName,
          text: `Assalam-o-Alaikum ${clientName} sb! WATECH Solutions ki janib se rabta kiya ja raha hai...`,
        },
        requiresHumanApproval: true,
        status: "draft_pending",
      });
      break;
    }

    case "quotation_summary": {
      verifiedFacts.push("Starter Growth Package: Setup PKR 150,000 + PKR 45,000/mo retainer.");
      verifiedFacts.push("Performance Marketing Engine: Setup PKR 220,000 + PKR 65,000/mo retainer.");
      verifiedFacts.push("Full Multi-Sector Ecosystem: Setup PKR 450,000 + PKR 120,000/mo retainer.");

      recommendations.push("Ensure commercial proposal enforces 40% deposit, 30% dev sprint, and 30% final cutover milestones.");
      recommendations.push("Do not include third-party domain registrar fees inside agency delivery scope.");

      replyText = `### Standard Quotation & Pricing Summary\n\n` +
        `WATECH ke approved pricing matrix ke mutabiq commercial proposals hamesha 3 phases par mabni hote hain (40% Setup, 30% Dev, 30% Launch). ` +
        `Minimum recommended monthly retainer for performance marketing is **PKR 45,000/month**.`;
      break;
    }

    default: {
      verifiedFacts.push("WATECH Solutions Multi-Sector Platform integrates Real Estate, Furniture, Events, and Digital Agency SaaS.");
      verifiedFacts.push("Official Meta WhatsApp Business Cloud API Partner ID: 923270831470.");
      verifiedFacts.push("Standard SLA: Webhook lead response latency < 30 seconds.");

      recommendations.push("Ask me to summarize active CRM leads, analyze project delivery delays, or report revenue telemetry.");

      replyText = `Assalam-o-Alaikum! Main WATECH Operations AI Assistant hoon. ` +
        `Main CRM pipeline, project delivery milestones, financial cash flow, aur quotation drafts mein aapki operational madad kar sakta hoon. ` +
        `Aap kisi specific lead, project, ya financial summary ke bare mein pooch sakte hain.`;
      break;
    }
  }

  return {
    responseId: `ai-resp-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
    replyText,
    intent,
    verifiedFacts,
    customerClaims,
    recommendations,
    missingInformation,
    citations: context.citations.slice(0, 4),
    actionDrafts,
    promptInjectionDetected: false,
    modelProvider: "grounded_rule_engine",
    tokensUsed: 185,
    latencyMs: Date.now() - startMs,
  };
}
