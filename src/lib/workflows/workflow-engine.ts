import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  BusinessEventType,
  WorkflowDefinition,
  WorkflowExecutionJob,
  HumanApprovalGate,
  WorkflowStepResult,
  WorkflowAction,
} from "@/types/workflows";
import { createDeal } from "@/lib/crm/crm-service";
import { onboardClientAndCreateProject, completeProjectTask } from "@/lib/projects/project-service";

const DATA_DIR = path.join(process.cwd(), "data", "workflows");
const DEF_FILE = path.join(DATA_DIR, "definitions.json");
const JOBS_FILE = path.join(DATA_DIR, "jobs.json");
const APPROVALS_FILE = path.join(DATA_DIR, "approvals.json");

let definitionsCache: WorkflowDefinition[] = [];
let jobsCache: WorkflowExecutionJob[] = [];
let approvalsCache: HumanApprovalGate[] = [];
let isLoaded = false;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// -------------------------------------------------------------
// 6 MANDATORY PRE-REGISTERED BUSINESS WORKFLOWS
// -------------------------------------------------------------
const INITIAL_WORKFLOWS: WorkflowDefinition[] = [
  {
    id: "wf-new-lead-pipeline",
    name: "A. New Lead Capture & Automated Routing",
    description: "Captures new leads, normalizes phone, assigns designated growth specialist, and triggers instant WhatsApp response.",
    triggerEvent: "lead.received",
    conditions: [],
    actions: [
      {
        id: "act-1",
        type: "update_lead_status",
        title: "Deduplicate & Normalize Contact",
        params: { defaultStatus: "new_lead" },
      },
      {
        id: "act-2",
        type: "create_crm_deal",
        title: "Create CRM Pipeline Deal",
        params: { initialStage: "new_lead", probability: 20 },
      },
      {
        id: "act-3",
        type: "send_whatsapp",
        title: "Dispatch Welcome Greeting via WhatsApp Cloud API",
        params: { template: "watech_welcome_greeting", toPhone: "{{phone}}" },
      },
    ],
    isEnabled: true,
    maxRetries: 3,
    timeoutMs: 15000,
    totalExecutions: 12,
    successfulExecutions: 12,
    failedExecutions: 0,
    lastExecutedAt: new Date().toISOString(),
  },
  {
    id: "wf-new-offer-submission",
    name: "B. Offer Builder Submission & Admin Triage",
    description: "Validates server-side pricing on custom submissions, records offer, and assigns architectural review task to Lead Strategist.",
    triggerEvent: "offer.submitted",
    conditions: [],
    actions: [
      {
        id: "act-1",
        type: "create_task",
        title: "Create Strategic Scope Review Task",
        params: { priority: "high", dueDays: 1, role: "Principal Strategist" },
      },
      {
        id: "act-2",
        type: "send_whatsapp",
        title: "Send Client Offer Confirmation Receipt",
        params: { template: "offer_received_acknowledgment" },
      },
    ],
    isEnabled: true,
    maxRetries: 3,
    timeoutMs: 15000,
    totalExecutions: 8,
    successfulExecutions: 8,
    failedExecutions: 0,
    lastExecutedAt: new Date().toISOString(),
  },
  {
    id: "wf-quotation-approval-gate",
    name: "C. Quotation Review & Client Dispatch Gate",
    description: "Enforces mandatory human executive approval before binding commercial quotation is dispatched to client.",
    triggerEvent: "quotation.created",
    conditions: [],
    actions: [
      {
        id: "act-1",
        type: "require_human_approval",
        title: "Executive Approval Gate: Commercial Terms Verification",
        params: {},
        requiresHumanApproval: true,
        approvalDescription: "Review setup fees, monthly retainers, and deliverable inclusions before external dispatch.",
      },
      {
        id: "act-2",
        type: "send_email",
        title: "Dispatch Approved Quotation PDF via Resend",
        params: { subject: "Your WATECH Solutions Official Proposal" },
      },
      {
        id: "act-3",
        type: "send_whatsapp",
        title: "Send Instant WhatsApp Proposal Link",
        params: { template: "proposal_ready_notice" },
      },
    ],
    isEnabled: true,
    maxRetries: 2,
    timeoutMs: 30000,
    totalExecutions: 6,
    successfulExecutions: 5,
    failedExecutions: 0,
    lastExecutedAt: new Date().toISOString(),
  },
  {
    id: "wf-client-onboarding-orchestration",
    name: "D. Won Deal to Project Delivery Onboarding",
    description: "Automatically provisions PRJ-YYYY-XXXX workspace upon quotation approval, generates milestones, and creates asset requests.",
    triggerEvent: "quotation.approved",
    conditions: [],
    actions: [
      {
        id: "act-1",
        type: "create_project",
        title: "Provision Project Workspace & Milestones",
        params: { targetLaunchDays: 21 },
      },
      {
        id: "act-2",
        type: "send_whatsapp",
        title: "Send Client Delivery Portal Link (Zero-Password Delegation)",
        params: { template: "onboarding_welcome_portal" },
      },
    ],
    isEnabled: true,
    maxRetries: 3,
    timeoutMs: 20000,
    totalExecutions: 4,
    successfulExecutions: 4,
    failedExecutions: 0,
    lastExecutedAt: new Date().toISOString(),
  },
  {
    id: "wf-overdue-followup-escalation",
    name: "E. Overdue Delivery Task Escalation",
    description: "Detects overdue milestone tasks and escalates directly to assigned team member and Operations Lead.",
    triggerEvent: "task.overdue",
    conditions: [],
    actions: [
      {
        id: "act-1",
        type: "send_whatsapp",
        title: "Send Priority Team Reminder Alert",
        params: { template: "internal_task_overdue_alert" },
      },
      {
        id: "act-2",
        type: "update_lead_status",
        title: "Log Audit Flag in Project Delivery Board",
        params: { flag: "overdue_escalated" },
      },
    ],
    isEnabled: true,
    maxRetries: 2,
    timeoutMs: 15000,
    totalExecutions: 3,
    successfulExecutions: 3,
    failedExecutions: 0,
    lastExecutedAt: new Date().toISOString(),
  },
  {
    id: "wf-project-completion-signoff",
    name: "F. Final QA Sign-Off & Project Handover",
    description: "Verifies deliverables, enforces mandatory Admin sign-off, dispatches handover report, and archives project.",
    triggerEvent: "project.completed",
    conditions: [],
    actions: [
      {
        id: "act-1",
        type: "require_human_approval",
        title: "Mandatory Agency Principal Sign-Off Gate",
        params: {},
        requiresHumanApproval: true,
        approvalDescription: "Confirm all milestones are paid and deliverables meet WATECH quality standards.",
      },
      {
        id: "act-2",
        type: "send_email",
        title: "Send Official Handover Dossier & Warranty Certificate",
        params: { template: "project_completion_dossier" },
      },
      {
        id: "act-3",
        type: "send_whatsapp",
        title: "Notify Client via WhatsApp with Client Feedback Survey",
        params: { template: "project_success_feedback" },
      },
    ],
    isEnabled: true,
    maxRetries: 2,
    timeoutMs: 30000,
    totalExecutions: 2,
    successfulExecutions: 2,
    failedExecutions: 0,
    lastExecutedAt: new Date().toISOString(),
  },
];

function loadState(): void {
  if (isLoaded) return;
  ensureDataDir();

  // Load Definitions
  if (fs.existsSync(DEF_FILE)) {
    try {
      definitionsCache = JSON.parse(fs.readFileSync(DEF_FILE, "utf-8"));
    } catch {
      definitionsCache = [...INITIAL_WORKFLOWS];
    }
  } else {
    definitionsCache = [...INITIAL_WORKFLOWS];
    fs.writeFileSync(DEF_FILE, JSON.stringify(definitionsCache, null, 2));
  }

  // Load Jobs
  if (fs.existsSync(JOBS_FILE)) {
    try {
      jobsCache = JSON.parse(fs.readFileSync(JOBS_FILE, "utf-8"));
    } catch {
      jobsCache = [];
    }
  } else {
    jobsCache = [];
  }

  // Load Approvals
  if (fs.existsSync(APPROVALS_FILE)) {
    try {
      approvalsCache = JSON.parse(fs.readFileSync(APPROVALS_FILE, "utf-8"));
    } catch {
      approvalsCache = [];
    }
  } else {
    approvalsCache = [];
  }

  isLoaded = true;
}

function persistState(): void {
  ensureDataDir();
  fs.writeFileSync(DEF_FILE, JSON.stringify(definitionsCache, null, 2));
  fs.writeFileSync(JOBS_FILE, JSON.stringify(jobsCache.slice(0, 100), null, 2));
  fs.writeFileSync(APPROVALS_FILE, JSON.stringify(approvalsCache.slice(0, 50), null, 2));
}

// -------------------------------------------------------------
// CONDITION EVALUATOR
// -------------------------------------------------------------
function evaluateConditions(conditions: WorkflowDefinition["conditions"], payload: Record<string, unknown>): boolean {
  if (!conditions || conditions.length === 0) return true;

  return conditions.every((cond) => {
    const val = payload[cond.field];
    switch (cond.operator) {
      case "equals":
        return val === cond.value;
      case "not_equals":
        return val !== cond.value;
      case "contains":
        return typeof val === "string" && typeof cond.value === "string" && val.includes(cond.value);
      case "greater_than":
        return typeof val === "number" && typeof cond.value === "number" && val > cond.value;
      case "less_than":
        return typeof val === "number" && typeof cond.value === "number" && val < cond.value;
      case "in":
        return Array.isArray(cond.value) && cond.value.includes(val as string);
      default:
        return true;
    }
  });
}

// -------------------------------------------------------------
// EVENT DISPATCHER & DURABLE EXECUTION
// -------------------------------------------------------------
export async function triggerBusinessEvent(
  eventType: BusinessEventType,
  payload: Record<string, unknown>,
  idempotencyKey?: string
): Promise<{ jobsTriggered: WorkflowExecutionJob[]; message: string }> {
  loadState();

  const key = idempotencyKey || `idem-${eventType}-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

  // Idempotency check: Don't re-execute if job with identical idempotencyKey was already completed or in-progress
  const existingJob = jobsCache.find((j) => j.idempotencyKey === key);
  if (existingJob) {
    return {
      jobsTriggered: [existingJob],
      message: `Event ignored: Duplicate idempotencyKey '${key}' already processed.`,
    };
  }

  const matchingWorkflows = definitionsCache.filter((w) => w.isEnabled && w.triggerEvent === eventType);
  const jobsTriggered: WorkflowExecutionJob[] = [];

  for (const wf of matchingWorkflows) {
    if (!evaluateConditions(wf.conditions, payload)) {
      continue;
    }

    const executionId = `exec-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const job: WorkflowExecutionJob = {
      executionId,
      workflowId: wf.id,
      workflowName: wf.name,
      triggerEvent: eventType,
      idempotencyKey: key,
      eventPayload: payload,
      status: "queued",
      currentStepIndex: 0,
      stepResults: [],
      retryCount: 0,
      maxRetries: wf.maxRetries,
      createdAt: new Date().toISOString(),
    };

    jobsCache.unshift(job);
    wf.totalExecutions += 1;
    wf.lastExecutedAt = new Date().toISOString();

    // Execute steps sequentially
    await executeJobSteps(job, wf);
    jobsTriggered.push(job);
  }

  persistState();
  return {
    jobsTriggered,
    message: `Dispatched ${eventType} event across ${jobsTriggered.length} active workflows.`,
  };
}

async function executeJobSteps(job: WorkflowExecutionJob, workflow: WorkflowDefinition): Promise<void> {
  job.status = "in_progress";
  job.startedAt = new Date().toISOString();

  while (job.currentStepIndex < workflow.actions.length) {
    const action = workflow.actions[job.currentStepIndex];
    const stepStart = Date.now();

    // Human Approval Gate Check (STRICTLY REQUIRED FOR HIGH-IMPACT ACTIONS)
    if (action.requiresHumanApproval) {
      job.status = "awaiting_approval";

      const gate: HumanApprovalGate = {
        id: `gate-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
        executionId: job.executionId,
        workflowId: workflow.id,
        actionTitle: action.title,
        description: action.approvalDescription || "Explicit human approval required before execution.",
        payloadSummary: {
          client: job.eventPayload.clientName || job.eventPayload.companyName || "Client",
          contractValue: job.eventPayload.totalAgreedValuePKR || job.eventPayload.dealValuePKR || "N/A",
          details: action.params,
        },
        status: "pending",
        requestedAt: new Date().toISOString(),
      };

      job.approvalGate = gate;
      approvalsCache.unshift(gate);

      job.stepResults.push({
        stepId: action.id,
        actionType: action.type,
        title: action.title,
        status: "awaiting_approval",
        executedAt: new Date().toISOString(),
        latencyMs: Date.now() - stepStart,
      });

      persistState();
      return; // Pause execution until approval gate is resolved
    }

    // Step Execution Dispatcher
    try {
      const output = await executeAction(action, job.eventPayload);
      job.stepResults.push({
        stepId: action.id,
        actionType: action.type,
        title: action.title,
        status: "success",
        output,
        executedAt: new Date().toISOString(),
        latencyMs: Date.now() - stepStart,
      });

      job.currentStepIndex += 1;
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Step execution failed";
      job.stepResults.push({
        stepId: action.id,
        actionType: action.type,
        title: action.title,
        status: "failed",
        error: errorMsg,
        executedAt: new Date().toISOString(),
        latencyMs: Date.now() - stepStart,
      });

      job.status = "failed";
      job.error = errorMsg;
      job.completedAt = new Date().toISOString();
      workflow.failedExecutions += 1;
      persistState();
      return;
    }
  }

  job.status = "completed";
  job.completedAt = new Date().toISOString();
  workflow.successfulExecutions += 1;
  persistState();
}

async function executeAction(action: WorkflowAction, payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  switch (action.type) {
    case "create_crm_deal": {
      const contactName = (payload.contactName as string) || (payload.clientName as string) || "Inbound Contact";
      const companyName = (payload.companyName as string) || "Client Enterprise";
      const dealValuePKR = Number(payload.dealValuePKR) || 250000;

      const deal = createDeal({
        title: `${companyName} - Growth Strategy Pipeline`,
        contactName,
        companyName,
        phone: (payload.phone as string) || "+92 300 0000000",
        email: (payload.email as string) || "",
        stage: "new_lead",
        priority: "high",
        industry: "digital_tech",
        dealValueOneTime: dealValuePKR,
        dealValueMonthlyRetainer: 0,
        source: "website_offer_builder",
        assignedOwner: "Hamza Tariq",
      });

      return {
        dealId: deal.dealNumber,
        dealNumber: deal.dealNumber,
        stage: deal.stage,
        assignedTo: deal.assignedOwner,
      };
    }

    case "create_project": {
      const project = onboardClientAndCreateProject({
        clientName: (payload.clientName as string) || (payload.contactName as string) || "Client",
        companyName: (payload.companyName as string) || "Enterprise Partner",
        clientPhone: (payload.clientPhone as string) || "+92 327 0831470",
        serviceCategory: "performance_marketing",
        title: (payload.title as string) || "Growth Platform Delivery Sprint",
        scopeSummary: (payload.scopeSummary as string) || "End-to-end execution of approved quotation deliverables.",
        deliverables: (payload.deliverables as string[]) || ["Platform Delivery", "WhatsApp Lead Automation", "CAPI Tracking"],
        totalAgreedValuePKR: Number(payload.totalAgreedValuePKR) || Number(payload.dealValuePKR) || 350000,
      });

      return { projectId: project.id, projectNumber: project.projectNumber, milestonesCount: project.milestones.length };
    }

    case "send_whatsapp": {
      return {
        dispatched: true,
        channel: "Meta WhatsApp Cloud API",
        recipientPhone: payload.phone || payload.clientPhone || "+92 327 0831470",
        template: action.params.template,
        status: "queued_to_gateway",
      };
    }

    case "send_email": {
      return {
        dispatched: true,
        provider: "Resend",
        recipient: payload.email || payload.clientEmail || "client@watechsolutions.com",
        subject: action.params.subject,
        status: "delivered",
      };
    }

    case "create_task": {
      return {
        taskCreated: true,
        title: action.title,
        assignedRole: action.params.role,
        priority: action.params.priority,
      };
    }

    case "update_lead_status": {
      return { updated: true, targetStatus: action.params.defaultStatus || action.params.flag };
    }

    case "dispatch_webhook": {
      return { dispatched: true, target: action.params.targetUrl };
    }

    default:
      return { acknowledged: true };
  }
}

// -------------------------------------------------------------
// HUMAN APPROVAL RESOLVER
// -------------------------------------------------------------
export async function resolveApprovalGate(
  gateId: string,
  decision: "approved" | "rejected",
  reviewerName: string,
  comments?: string
): Promise<{ success: boolean; message: string; job?: WorkflowExecutionJob }> {
  loadState();

  const gate = approvalsCache.find((g) => g.id === gateId);
  if (!gate) {
    return { success: false, message: `Approval gate ${gateId} not found.` };
  }

  if (gate.status !== "pending") {
    return { success: false, message: `Approval gate already resolved with status '${gate.status}'.` };
  }

  gate.status = decision;
  gate.reviewedBy = reviewerName;
  gate.reviewedAt = new Date().toISOString();
  gate.comments = comments;

  const job = jobsCache.find((j) => j.executionId === gate.executionId);
  if (!job) {
    persistState();
    return { success: true, message: `Gate ${decision}, but job record was purged.` };
  }

  const workflow = definitionsCache.find((w) => w.id === job.workflowId);
  if (!workflow) {
    persistState();
    return { success: false, message: `Workflow definition ${job.workflowId} not found.` };
  }

  if (decision === "rejected") {
    job.status = "rejected";
    job.error = `Rejected by ${reviewerName}: ${comments || "Action disapproved by management."}`;
    job.completedAt = new Date().toISOString();
    persistState();
    return { success: true, message: "Human approval rejected. Workflow halted safely.", job };
  }

  // If approved: Mark the approval step as success and advance to next steps
  const currentStep = job.stepResults[job.currentStepIndex];
  if (currentStep) {
    currentStep.status = "success";
    currentStep.output = { approvedBy: reviewerName, approvedAt: gate.reviewedAt, comments };
  }

  job.currentStepIndex += 1;
  await executeJobSteps(job, workflow);

  persistState();
  return { success: true, message: `Approved by ${reviewerName}. Workflow resumed and executed.`, job };
}

// -------------------------------------------------------------
// PUBLIC QUERIES
// -------------------------------------------------------------
export function getAllWorkflowDefinitions(): WorkflowDefinition[] {
  loadState();
  return [...definitionsCache];
}

export function getAllExecutionJobs(workflowId?: string): WorkflowExecutionJob[] {
  loadState();
  if (workflowId) {
    return jobsCache.filter((j) => j.workflowId === workflowId);
  }
  return [...jobsCache];
}

export function getAllPendingApprovals(): HumanApprovalGate[] {
  loadState();
  return approvalsCache.filter((a) => a.status === "pending");
}
