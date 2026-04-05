"use client"

import { downloadCsvFile, downloadTextFile } from "@/lib/file-download"
import { Deal } from "@/lib/types/deal"
import { Lead } from "@/lib/types/lead"
import { Proposal } from "@/lib/types/proposal"

const BILLING_PLAN_ORDER = ["Starter", "Growth", "Enterprise"] as const

function getProposalPlan(expectedUsers: number) {
  if (expectedUsers >= 200) {
    return "Enterprise"
  }

  if (expectedUsers >= 50) {
    return "Growth"
  }

  return "Starter"
}

function formatWorkspace(companyName: string) {
  return companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function createDealFromLead(lead: Lead): Deal {
  return {
    id: `deal-${Date.now()}`,
    dealName: `${lead.companyName} - ${lead.interestedModules[0] ?? "Platform"} rollout`,
    companyName: lead.companyName,
    contactPerson: lead.leadName,
    leadId: lead.id,
    owner: lead.owner,
    value: lead.dealValue,
    stage: lead.stage === "CLOSED_WON" || lead.stage === "CLOSED_LOST" ? "NEW" : lead.stage,
    probability: lead.stage === "NEGOTIATION" ? 65 : lead.stage === "PROPOSAL_SENT" ? 50 : 25,
    expectedCloseDate: lead.nextFollowUp,
    modulesInterested: lead.interestedModules,
    createdAt: new Date().toISOString(),
    status: "ACTIVE",
    priority:
      lead.dealValue >= 50000 ? "High" : lead.dealValue >= 12000 ? "Medium" : "Low",
  }
}

export function createProposalFromLead(lead: Lead): Proposal {
  const plan = getProposalPlan(lead.expectedUsers)
  const billingCycle = lead.expectedUsers >= 100 ? "YEARLY" : "MONTHLY"
  const amount = lead.dealValue
  const discount = billingCycle === "YEARLY" ? Math.round(amount * 0.08) : 0
  const tax = Math.round((amount - discount) * 0.1)
  const total = amount - discount + tax

  return {
    id: `proposal-${Date.now()}`,
    proposalNumber: `PROP-${Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0")}`,
    companyName: lead.companyName,
    dealId: lead.id,
    plan,
    modules: lead.interestedModules,
    usersCount: lead.expectedUsers,
    billingCycle,
    amount,
    discount,
    tax,
    total,
    validUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
      .toISOString()
      .slice(0, 10),
    status: "DRAFT",
    createdAt: new Date().toISOString().slice(0, 10),
    createdBy: lead.owner,
  }
}

export function getSubscriptionPlanFromProposal(proposal: Proposal) {
  if ((BILLING_PLAN_ORDER as readonly string[]).includes(proposal.plan)) {
    return proposal.plan
  }

  return proposal.plan === "Pro" ? "Growth" : "Starter"
}

export function downloadLeadsCsv(leads: Lead[]) {
  downloadCsvFile(
    `crm-leads-${new Date().toISOString().slice(0, 10)}.csv`,
    [
      "Lead Name",
      "Company",
      "Email",
      "Phone",
      "Industry",
      "Country",
      "Owner",
      "Stage",
      "Expected Users",
      "Deal Value",
    ],
    leads.map((lead) => [
      lead.leadName,
      lead.companyName,
      lead.email,
      lead.phone,
      lead.industry,
      lead.country,
      lead.owner,
      lead.stage,
      lead.expectedUsers,
      lead.dealValue,
    ])
  )
}

export function downloadProposalDocument(proposal: Proposal) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${proposal.proposalNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; color: #111827; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
    .label { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; }
    .value { font-weight: 700; margin-top: 4px; }
    .card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .total { font-size: 28px; font-weight: 700; color: #1d4ed8; }
    .badge { display: inline-block; padding: 6px 10px; border-radius: 999px; background: #eff6ff; color: #1d4ed8; font-size: 12px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="badge">SAASA Proposal</div>
      <h1>${proposal.proposalNumber}</h1>
      <p>Prepared for ${proposal.companyName}</p>
    </div>
    <div>
      <div class="label">Suggested Workspace</div>
      <div class="value">${formatWorkspace(proposal.companyName)}.saasa.app</div>
    </div>
  </div>

  <div class="card">
    <div class="label">Plan</div>
    <div class="value">${proposal.plan} (${proposal.billingCycle})</div>
  </div>

  <div class="card">
    <div class="label">Modules</div>
    <div class="value">${proposal.modules.join(", ")}</div>
  </div>

  <div class="card">
    <div class="label">Commercial Summary</div>
    <p>Base amount: $${proposal.amount.toLocaleString()}</p>
    <p>Discount: $${proposal.discount.toLocaleString()}</p>
    <p>Tax: $${proposal.tax.toLocaleString()}</p>
    <p class="total">Total: $${proposal.total.toLocaleString()}</p>
  </div>
</body>
</html>`

  downloadTextFile(
    `${proposal.proposalNumber.toLowerCase()}.html`,
    html,
    "text/html;charset=utf-8"
  )
}
