/**
 * WATECH SOLUTIONS - AI-POWERED BUSINESS OPERATIONS ASSISTANT DOMAIN MODEL
 * Strictly typed interfaces for grounded assistant prompts, context retrieval,
 * anti-hallucination source attribution, prompt injection security, and controlled action drafts.
 */

export type AiIntentType =
  | "lead_summary"
  | "lead_qualification"
  | "conversation_summary"
  | "followup_draft"
  | "discovery_questions"
  | "quotation_summary"
  | "project_delay_analysis"
  | "revenue_performance_summary"
  | "operational_improvement"
  | "general_inquiry";

export interface GroundedContextCitation {
  sourceType: "crm_deal" | "project_record" | "service_catalogue" | "financial_ledger" | "policy_doc";
  sourceId: string; // e.g. "PRJ-2026-089", "DEAL-2026-012", "cat-real-estate-crm"
  title: string;
  verifiedFactSnippet: string;
}

export interface ControlledActionDraft {
  id: string;
  actionType: "save_crm_note" | "dispatch_whatsapp_draft" | "create_project_task" | "update_deal_stage";
  title: string;
  targetRecordId?: string;
  proposedPayload: Record<string, unknown>;
  requiresHumanApproval: true;
  status: "draft_pending" | "approved" | "rejected";
}

export interface AssistantResponsePayload {
  responseId: string;
  replyText: string;
  intent: AiIntentType;
  verifiedFacts: string[];
  customerClaims: string[];
  recommendations: string[];
  missingInformation: string[];
  citations: GroundedContextCitation[];
  actionDrafts: ControlledActionDraft[];
  promptInjectionDetected: boolean;
  modelProvider: "gemini_api" | "grounded_rule_engine";
  tokensUsed?: number;
  latencyMs: number;
}

export interface AssistantChatHistoryItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  payload?: AssistantResponsePayload;
}
