import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/crm/auth";
import {
  getAllProjects,
  onboardClientAndCreateProject,
} from "@/lib/projects/project-service";
import { getDealById } from "@/lib/crm/crm-service";
import { ServiceTypeCategory } from "@/types/projects";

export async function GET(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || undefined;
    const priority = searchParams.get("priority") || undefined;
    const category = searchParams.get("category") || undefined;
    const search = searchParams.get("search") || undefined;

    const projects = getAllProjects({ status, priority, category, search });

    return NextResponse.json({
      success: true,
      data: {
        projects,
        count: projects.length,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "FETCH_FAILED", message: error instanceof Error ? error.message : "Failed to load projects" },
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = verifyAdminAuth(req);
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: auth.reason || "Unauthorized" } },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { dealId, clientName, companyName, clientPhone, clientEmail, title, serviceCategory, scopeSummary, deliverables, explicitExclusions, totalAgreedValuePKR, monthlyRetainerPKR, targetLaunchDays } = body;

    // If dealId provided, auto-populate from CRM won deal
    let cClientName = clientName;
    let cCompanyName = companyName;
    let cPhone = clientPhone;
    let cEmail = clientEmail;
    let cTotalVal = totalAgreedValuePKR;
    let cMonthly = monthlyRetainerPKR;
    let cTitle = title;

    if (dealId) {
      const deal = getDealById(dealId);
      if (deal) {
        cClientName = cClientName || deal.contactName;
        cCompanyName = cCompanyName || deal.companyName;
        cPhone = cPhone || deal.phone;
        cEmail = cEmail || deal.email;
        cTotalVal = cTotalVal || deal.dealValueOneTime;
        cMonthly = cMonthly || deal.dealValueMonthlyRetainer;
        cTitle = cTitle || deal.title;
      }
    }

    if (!cClientName || !cPhone || !cTitle) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Client Name, Phone, and Project Title are required." },
        },
        { status: 400 }
      );
    }

    const project = onboardClientAndCreateProject({
      dealId,
      clientName: cClientName,
      companyName: cCompanyName || "Independent Client",
      clientPhone: cPhone,
      clientEmail: cEmail,
      serviceCategory: (serviceCategory as ServiceTypeCategory) || "performance_marketing",
      title: cTitle,
      scopeSummary: scopeSummary || `${cTitle} - Standard Onboarding Blueprint`,
      deliverables: Array.isArray(deliverables) && deliverables.length > 0 ? deliverables : ["Strategy Roadmap", "Core Implementation", "QA Launch"],
      explicitExclusions,
      totalAgreedValuePKR: Number(cTotalVal) || 50000,
      monthlyRetainerPKR: Number(cMonthly) || 0,
      targetLaunchDays: Number(targetLaunchDays) || 21,
    });

    return NextResponse.json(
      {
        success: true,
        data: { project },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "CREATE_FAILED", message: error instanceof Error ? error.message : "Failed to onboard project" },
      },
      { status: 500 }
    );
  }
}
