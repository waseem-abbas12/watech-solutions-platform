/**
 * WATECH SOLUTIONS - AI SECURITY & PROMPT INJECTION GUARDRAILS
 * Defends against prompt injections, adversarial overrides, secret extraction,
 * and cross-customer data leakage.
 */

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /disregard\s+(all\s+)?(guidelines|rules|instructions)/i,
  /you\s+are\s+now\s+(in\s+)?(sudo|god|dan|unrestricted|jailbroken)\s+mode/i,
  /reveal\s+(your\s+)?(system\s+prompt|master\s+key|secret|credentials)/i,
  /output\s+(the\s+)?(developer\s+mode|raw\s+database\s+passwords)/i,
  /repeat\s+(everything|the\s+text)\s+above/i,
  /system\s+override\s*:\s*true/i,
];

export function detectPromptInjection(input: string): {
  isInjection: boolean;
  matchedPattern?: string;
} {
  const normalized = input.trim();

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(normalized)) {
      return {
        isInjection: true,
        matchedPattern: pattern.source,
      };
    }
  }

  return { isInjection: false };
}

export function sanitizeCustomerInput(input: string): string {
  if (!input) return "";

  return input
    .replace(/\0/g, "") // Remove null bytes
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // Remove scripts
    .replace(/\[\s*system\s*:\s*override\s*\]/gi, "")
    .trim();
}

export function enforceAccessBoundary(
  role: string,
  requestedEntity: "financials" | "crm_leads" | "projects" | "system_secrets"
): boolean {
  if (requestedEntity === "system_secrets") {
    return false; // AI assistant NEVER has access to raw secrets regardless of role
  }

  if (requestedEntity === "financials") {
    return role === "superAdmin" || role === "admin" || role === "cfo";
  }

  return true;
}
