import { mockPlans } from "./plans-data"
import { subscriptionsData } from "./subscriptions-data"
import { Company, SubscriptionStatus } from "../types/company"
import { Subscription } from "../types/subscription"
import {
  CompanyAuditEntry,
  CompanyUsageMetrics,
  CompanyWorkspaceUser,
} from "../types/company-workspace"

export const COMPANY_MODULE_LIBRARY = [
  {
    id: "Recruitment",
    description: "ATS, requisitions, shortlist management, and interview orchestration.",
    includedIn: ["Growth", "Enterprise"],
    isCore: false,
  },
  {
    id: "Employee Management",
    description: "Core employee records, organization structure, and lifecycle actions.",
    includedIn: ["Starter", "Growth", "Enterprise"],
    isCore: true,
  },
  {
    id: "Payroll",
    description: "Salary runs, deductions, payouts, and statutory payroll controls.",
    includedIn: ["Enterprise"],
    isCore: false,
  },
  {
    id: "Job Portal",
    description: "Public career site experience and branded application collection.",
    includedIn: ["Starter", "Growth", "Enterprise"],
    isCore: false,
  },
  {
    id: "LMS",
    description: "Learning paths, certifications, and training assignment tracking.",
    includedIn: ["Enterprise"],
    isCore: false,
  },
  {
    id: "Analytics",
    description: "Cross-module dashboards, reports, and executive workforce visibility.",
    includedIn: ["Enterprise"],
    isCore: false,
  },
  {
    id: "Time & Attendance",
    description: "Shift coverage, attendance capture, and exception handling workflows.",
    includedIn: ["Starter", "Growth", "Enterprise"],
    isCore: false,
  },
  {
    id: "Expense Management",
    description: "Claims, policy checks, and reimbursement workflow tracking.",
    includedIn: ["Enterprise"],
    isCore: false,
  },
] as const

const planDefaults: Record<
  string,
  {
    usersLimit: number
    storageLimit: number
    aiCreditsLimit: number
    whatsappLimit: number
    monthlyAmount: number
    yearlyAmount: number
    modules: string[]
  }
> = {
  Starter: {
    usersLimit: 10,
    storageLimit: 10,
    aiCreditsLimit: 100,
    whatsappLimit: 500,
    monthlyAmount: 49,
    yearlyAmount: 490,
    modules: ["Employee Management", "Time & Attendance", "Job Portal"],
  },
  Growth: {
    usersLimit: 50,
    storageLimit: 50,
    aiCreditsLimit: 500,
    whatsappLimit: 2000,
    monthlyAmount: 149,
    yearlyAmount: 1490,
    modules: ["Employee Management", "Recruitment", "Time & Attendance", "Job Portal"],
  },
  Enterprise: {
    usersLimit: 250,
    storageLimit: 500,
    aiCreditsLimit: 2000,
    whatsappLimit: 10000,
    monthlyAmount: 499,
    yearlyAmount: 4990,
    modules: [
      "Employee Management",
      "Recruitment",
      "Payroll",
      "LMS",
      "Analytics",
      "Job Portal",
      "Time & Attendance",
      "Expense Management",
    ],
  },
}

function normalizeCompanyId(companyId: string) {
  return companyId.replace(/^comp-0*/, "")
}

function resolvePlanDefaults(planName: string) {
  return planDefaults[planName] ?? planDefaults.Growth
}

export function buildCompanySubscription(company: Company): Subscription {
  const matchingSubscription = subscriptionsData.find((subscription) => {
    return (
      subscription.companyId === company.id ||
      subscription.companyId === normalizeCompanyId(company.id)
    )
  })

  const defaults = resolvePlanDefaults(company.plan)

  if (matchingSubscription) {
    return {
      ...matchingSubscription,
      companyId: company.id,
      companyName: company.companyName,
      plan: company.plan,
      modules: Array.from(new Set([...defaults.modules, ...company.activeModules])),
      usersUsed: company.usersCount,
      renewalDate: company.renewalDate,
      status: company.subscriptionStatus,
      amount:
        matchingSubscription.billingCycle === "YEARLY"
          ? defaults.yearlyAmount
          : defaults.monthlyAmount,
      mrr:
        matchingSubscription.billingCycle === "YEARLY"
          ? Math.round(defaults.yearlyAmount / 12)
          : defaults.monthlyAmount,
      usersLimit: Math.max(matchingSubscription.usersLimit, defaults.usersLimit),
      aiCreditsLimit: Math.max(
        matchingSubscription.aiCreditsLimit,
        defaults.aiCreditsLimit
      ),
      storageLimit: Math.max(matchingSubscription.storageLimit, defaults.storageLimit),
      whatsappLimit: Math.max(
        matchingSubscription.whatsappLimit,
        defaults.whatsappLimit
      ),
    }
  }

  const billingCycle = company.plan === "Enterprise" ? "YEARLY" : "MONTHLY"
  const amount =
    billingCycle === "YEARLY" ? defaults.yearlyAmount : defaults.monthlyAmount

  return {
    id: `sub-${company.id}`,
    companyId: company.id,
    companyName: company.companyName,
    plan: company.plan,
    modules: Array.from(new Set([...defaults.modules, ...company.activeModules])),
    addOns: [],
    usersLimit: Math.max(defaults.usersLimit, company.usersCount + 5),
    usersUsed: company.usersCount,
    storageLimit: defaults.storageLimit,
    storageUsed: Math.max(4, Math.round(company.usersCount * 0.08)),
    aiCreditsLimit: defaults.aiCreditsLimit,
    aiCreditsUsed: Math.max(10, Math.round(defaults.aiCreditsLimit * 0.32)),
    whatsappLimit: defaults.whatsappLimit,
    whatsappUsed: Math.max(20, Math.round(defaults.whatsappLimit * 0.24)),
    billingCycle,
    amount,
    mrr: billingCycle === "YEARLY" ? Math.round(amount / 12) : amount,
    startDate: company.createdAt,
    renewalDate: company.renewalDate,
    status: company.subscriptionStatus,
    autoRenew: company.subscriptionStatus !== "CANCELLED",
    paymentMethod: "Visa •••• 4242",
    lastPaymentDate: company.createdAt,
    lastPaymentStatus:
      company.subscriptionStatus === "PAST_DUE" ? "FAILED" : "SUCCESS",
    invoices: [
      {
        id: `inv-${company.id}-1`,
        invoiceNumber: `INV-${new Date(company.createdAt).getFullYear()}-${normalizeCompanyId(company.id).padStart(3, "0")}`,
        amount,
        dueDate: company.renewalDate,
        paidDate:
          company.subscriptionStatus === "PAST_DUE" ? undefined : company.createdAt,
        status: company.subscriptionStatus === "PAST_DUE" ? "OVERDUE" : "PAID",
      },
    ],
    activityLogs: [],
    createdAt: company.createdAt,
  }
}

export function buildCompanyWorkspaceUsers(company: Company): CompanyWorkspaceUser[] {
  const emailDomain =
    company.contactEmail.split("@")[1] ||
    `${company.workspace.replace(/[^a-z0-9-]/gi, "")}.com`

  return [
    {
      id: `${company.id}-user-owner`,
      name: company.contactName,
      email: company.contactEmail,
      role: "OWNER",
      status: "ACTIVE",
      department: "Executive",
      lastLogin: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
    {
      id: `${company.id}-user-admin`,
      name: "Sarah Operations",
      email: `operations@${emailDomain}`,
      role: "ADMIN",
      status: "ACTIVE",
      department: "Operations",
      lastLogin: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
    {
      id: `${company.id}-user-hr`,
      name: "Maya HR",
      email: `maya.hr@${emailDomain}`,
      role: "HR_MANAGER",
      status: "ACTIVE",
      department: "People Ops",
      lastLogin: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    },
    {
      id: `${company.id}-user-finance`,
      name: "Daniel Finance",
      email: `finance@${emailDomain}`,
      role: "FINANCE",
      status: company.plan === "Starter" ? "INVITED" : "ACTIVE",
      department: "Finance",
      lastLogin:
        company.plan === "Starter"
          ? null
          : new Date(Date.now() - 1000 * 60 * 1440).toISOString(),
    },
    {
      id: `${company.id}-user-viewer`,
      name: "Liam Auditor",
      email: `auditor@${emailDomain}`,
      role: "VIEWER",
      status:
        company.subscriptionStatus === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
      department: "Compliance",
      lastLogin: new Date(Date.now() - 1000 * 60 * 2880).toISOString(),
    },
  ]
}

export function buildCompanyUsageMetrics(
  company: Company,
  subscription: Subscription
): CompanyUsageMetrics {
  const jobsCreated = company.activeModules.includes("Recruitment")
    ? Math.max(6, Math.round(company.usersCount / 24))
    : 0
  const candidatesProcessed = jobsCreated * 38
  const payrollRuns = company.activeModules.includes("Payroll")
    ? Math.max(2, Math.round(Math.max(1, subscription.usersUsed / 400)))
    : 0

  return {
    employeesManaged: company.usersCount,
    jobsCreated,
    candidatesProcessed,
    payrollRuns,
    storageUsed: subscription.storageUsed,
    apiCalls: Math.max(32000, company.usersCount * 130),
    monthlyActiveUsers: Math.min(subscription.usersUsed, Math.max(5, Math.round(subscription.usersUsed * 0.78))),
    lastUpdated: new Date().toISOString(),
  }
}

export function buildCompanyAuditEntries(
  company: Company,
  users: CompanyWorkspaceUser[],
  subscription: Subscription
): CompanyAuditEntry[] {
  const owner = users[0]?.name ?? company.contactName
  const admin = users[1]?.name ?? "Platform Admin"
  const now = Date.now()

  return [
    {
      id: `${company.id}-audit-1`,
      timestamp: new Date(now - 1000 * 60 * 40).toISOString(),
      user: owner,
      action: "Account profile reviewed",
      module: "Tenant Governance",
      ipAddress: "192.168.1.24",
    },
    {
      id: `${company.id}-audit-2`,
      timestamp: new Date(now - 1000 * 60 * 220).toISOString(),
      user: admin,
      action: "User seat usage synced",
      module: "Billing",
      ipAddress: "Internal",
    },
    {
      id: `${company.id}-audit-3`,
      timestamp: new Date(now - 1000 * 60 * 880).toISOString(),
      user: "System",
      action:
        subscription.status === "PAST_DUE"
          ? "Payment retry scheduled"
          : "Renewal health check completed",
      module: "Subscriptions",
      ipAddress: "Internal",
    },
    {
      id: `${company.id}-audit-4`,
      timestamp: new Date(now - 1000 * 60 * 1440).toISOString(),
      user: owner,
      action: `Module access reviewed for ${company.activeModules[0] ?? "Employee Management"}`,
      module: "Modules",
      ipAddress: "203.0.113.17",
    },
  ]
}

export function getPlanPricing(planName: string, billingCycle: "MONTHLY" | "YEARLY") {
  const matchingPlan = mockPlans.find(
    (plan) => plan.name === planName && plan.status !== "ARCHIVED"
  )

  if (!matchingPlan) {
    const defaults = resolvePlanDefaults(planName)
    return billingCycle === "YEARLY"
      ? defaults.yearlyAmount
      : defaults.monthlyAmount
  }

  return billingCycle === "YEARLY"
    ? matchingPlan.yearlyPrice
    : matchingPlan.monthlyPrice
}

export function getPlanCapacity(planName: string) {
  return resolvePlanDefaults(planName)
}

export function calculateSubscriptionAmount(
  planName: string,
  billingCycle: "MONTHLY" | "YEARLY",
  usersLimit: number,
  addOns: string[]
) {
  const matchingPlan = mockPlans.find(
    (plan) => plan.name === planName && plan.status !== "ARCHIVED"
  )
  const baseAmount = getPlanPricing(planName, billingCycle)

  if (!matchingPlan) {
    return {
      amount: baseAmount,
      mrr: billingCycle === "YEARLY" ? Math.round(baseAmount / 12) : baseAmount,
    }
  }

  const extraUsers = Math.max(0, usersLimit - matchingPlan.includedUsers)
  const extraUserMultiplier = billingCycle === "YEARLY" ? 12 : 1
  const extraUserCharge =
    extraUsers * matchingPlan.extraUserPrice * extraUserMultiplier

  const addOnCharge = matchingPlan.addOns.reduce((total, addOn) => {
    if (!addOns.includes(addOn.name)) {
      return total
    }

    if (addOn.billingCycle === "ONE_TIME") {
      return total + addOn.price
    }

    return total + addOn.price * (billingCycle === "YEARLY" ? 12 : 1)
  }, 0)

  const amount = baseAmount + extraUserCharge + addOnCharge

  return {
    amount,
    mrr: billingCycle === "YEARLY" ? Math.round(amount / 12) : amount,
  }
}

export function getPlanStatusFromSubscription(
  status: SubscriptionStatus
): "healthy" | "attention" | "critical" {
  if (status === "ACTIVE" || status === "TRIAL") {
    return "healthy"
  }

  if (status === "PAST_DUE") {
    return "attention"
  }

  return "critical"
}
