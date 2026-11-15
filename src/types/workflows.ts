/**
 * WATECH SOLUTIONS - CENTRAL BUSINESS WORKFLOW AUTOMATION DOMAIN MODEL
 * Strictly typed interfaces for event-driven workflows, conditions, actions,
 * durable job persistence, idempotency, and human approval safety gates.
 */

export type BusinessEventType =
  | "lead.received"
  | "lead.qualified"
  | "offer.submitted"
  | "quotation.created"
  | "quotation.approved"
  | "payment.verified"
  | "project.started"
  | "task.overdue"
  | "project.completed"
  | "customer.request_received";

export type ConditionOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "greater_than"
  | "less_than"
  | "in";

export interface WorkflowCondition {
  field: string; // e.g. "dealValuePKR", "category", "status"
  operator: ConditionOperator;
  value: string | number | boolean | string[];
}

export type WorkflowActionType =
  | "send_whatsapp"
  | "send_email"
  | "create_crm_deal"
  | "create_project"
  | "create_task"
  | "dispatch_webhook"
  | "require_human_approval"
  | "update_lead_status";

export interface WorkflowAction {
  id: string;
  type: WorkflowActionType;
  title: string;
  params: Record<string, unknown>;
  requiresHumanApproval?: boolean;
  approvalDescription?: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  triggerEvent: BusinessEventType;
  conditions: WorkflowCondition[];
  actions: WorkflowAction[];
  isEnabled: boolean;
  maxRetries: number;
  timeoutMs: number;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  lastExecutedAt?: string;
}

export type JobExecutionStatus =
  | "queued"
  | "in_progress"
  | "awaiting_approval"
  | "completed"
  | "failed"
  | "rejected";

export interface WorkflowStepResult {
  stepId: string;
  actionType: WorkflowActionType;
  title: string;
  status: "success" | "failed" | "skipped" | "awaiting_approval";
  output?: Record<string, unknown>;
  error?: string;
  executedAt: string;
  latencyMs: number;
}

export interface HumanApprovalGate {
  id: string;
  executionId: string;
  workflowId: string;
  actionTitle: string;
  description: string;
  payloadSummary: Record<string, unknown>;
  status: "pending" | "approved" | "rejected";
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  comments?: string;
}

export interface WorkflowExecutionJob {
  executionId: string;
  workflowId: string;
  workflowName: string;
  triggerEvent: BusinessEventType;
  idempotencyKey: string;
  eventPayload: Record<string, unknown>;
  status: JobExecutionStatus;
  currentStepIndex: number;
  stepResults: WorkflowStepResult[];
  approvalGate?: HumanApprovalGate;
  retryCount: number;
  maxRetries: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}
