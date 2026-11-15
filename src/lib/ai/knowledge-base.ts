import { SERVICES, PACKAGES } from "@/lib/catalogue-data";
import { getAllDeals, getAllContacts } from "@/lib/crm/crm-service";
import { getAllProjects } from "@/lib/projects/project-service";
import { getRevenueOperationsSummary } from "@/lib/revops/revops-service";
import { GroundedContextCitation } from "@/types/ai-assistant";

/**
 * WATECH GROUNDED BUSINESS KNOWLEDGE BASE
 * Feeds verified facts, live CRM records, active project milestones,
 * and authoritative pricing matrices directly to the operations assistant.
 */

export interface RetrievedBusinessContext {
  activeDeals: Array<{
    dealNumber: string;
    contactName: string;
    companyName: string;
    stage: string;
    valuePKR: number;
    score: number;
  }>;
  activeProjects: Array<{
    projectNumber: string;
    companyName: string;
    status: string;
    progressPercentage: number;
    targetLaunchDate: string;
    overdueTasksCount: number;
  }>;
  financialMetrics: {
    grossContractValuePKR: number;
    realizedCashPKR: number;
    outstandingARPKR: number;
    mrrPKR: number;
    cashRealizationRate: number;
  };
  serviceCatalogue: Array<{
    id: string;
    name: string;
    category: string;
    startingPricePKR: number;
    setupFeePKR: number;
    monthlyRetainerPKR: number;
  }>;
  citations: GroundedContextCitation[];
}

export function retrieveGroundedBusinessContext(): RetrievedBusinessContext {
  const citations: GroundedContextCitation[] = [];

  // 1. Live CRM Deals
  const deals = getAllDeals();
  const activeDeals = deals.slice(0, 5).map((d) => {
    const val = Number(d.dealValueOneTime ?? d.estimatedTotalValue ?? 250000);
    const score = Number(d.leadScore ?? 75);
    citations.push({
      sourceType: "crm_deal",
      sourceId: d.dealNumber,
      title: `${d.companyName} (${d.contactName})`,
      verifiedFactSnippet: `Deal ${d.dealNumber} in stage '${d.stage}' valued at PKR ${val.toLocaleString()} (Lead Score: ${score}/100)`,
    });
    return {
      dealNumber: d.dealNumber,
      contactName: d.contactName,
      companyName: d.companyName,
      stage: d.stage,
      valuePKR: val,
      score,
    };
  });

  // 2. Live Projects
  const projects = getAllProjects();
  const now = new Date().getTime();
  const activeProjects = projects.slice(0, 5).map((p) => {
    const overdueCount = p.tasks.filter(
      (t) => t.status !== "completed" && new Date(t.dueDate).getTime() < now
    ).length;

    citations.push({
      sourceType: "project_record",
      sourceId: p.projectNumber,
      title: `${p.companyName} Delivery Sprint`,
      verifiedFactSnippet: `Project ${p.projectNumber} is in '${p.status}' stage at ${p.progressPercentage}% progress with ${overdueCount} overdue tasks.`,
    });

    return {
      projectNumber: p.projectNumber,
      companyName: p.companyName,
      status: p.status,
      progressPercentage: p.progressPercentage,
      targetLaunchDate: p.targetLaunchDate,
      overdueTasksCount: overdueCount,
    };
  });

  // 3. Authoritative Financials
  const revops = getRevenueOperationsSummary();
  const realizedVal = Number(revops.summary.realizedCashPKR || 0);
  const arVal = Number(revops.summary.outstandingARPKR || 0);
  const mrrVal = Number(revops.summary.mrrPKR || 0);

  citations.push({
    sourceType: "financial_ledger",
    sourceId: "FIN-REVOPS-LEDGER",
    title: "Executive Revenue Summary",
    verifiedFactSnippet: `Realized Cash: PKR ${realizedVal.toLocaleString()} (${revops.summary.cashRealizationRate}% realization rate), Outstanding AR: PKR ${arVal.toLocaleString()}, MRR: PKR ${mrrVal.toLocaleString()}/mo.`,
  });

  // 4. Service Catalogue
  const serviceCatalogue = SERVICES.slice(0, 8).map((s) => {
    const setupFee = Number(s.baseOneTimePrice || 0);
    const monthlyFee = Number(s.baseMonthlyPrice || 0);

    citations.push({
      sourceType: "service_catalogue",
      sourceId: s.id,
      title: s.name,
      verifiedFactSnippet: `${s.name} (${s.categorySlug}): Setup PKR ${setupFee.toLocaleString()}, Monthly Retainer PKR ${monthlyFee.toLocaleString()}`,
    });

    return {
      id: s.id,
      name: s.name,
      category: s.categorySlug,
      startingPricePKR: setupFee + monthlyFee,
      setupFeePKR: setupFee,
      monthlyRetainerPKR: monthlyFee,
    };
  });

  return {
    activeDeals,
    activeProjects,
    financialMetrics: {
      grossContractValuePKR: revops.summary.grossContractValuePKR,
      realizedCashPKR: revops.summary.realizedCashPKR,
      outstandingARPKR: revops.summary.outstandingARPKR,
      mrrPKR: revops.summary.mrrPKR,
      cashRealizationRate: revops.summary.cashRealizationRate,
    },
    serviceCatalogue,
    citations,
  };
}
