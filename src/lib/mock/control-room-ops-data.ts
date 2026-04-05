export interface AnalyticsReport {
  id: string
  name: string
  module: string
  owner: string
  frequency: "DAILY" | "WEEKLY" | "MONTHLY"
  status: "scheduled" | "paused" | "draft"
  lastRun: string
  nextRun: string
  recipients: number
}

export interface AnalyticsSignal {
  id: string
  title: string
  description: string
  severity: "healthy" | "watch" | "critical"
  href: string
}

export interface TenantOnboardingWorkspace {
  id: string
  companyId: string
  companyName: string
  workspace: string
  planName: string
  owner: string
  implementationOwner: string
  stage: "DISCOVERY" | "KYC" | "CONFIGURATION" | "TRAINING" | "READY" | "LIVE"
  status: "pending" | "in_progress" | "blocked" | "completed"
  tasksCompleted: number
  tasksTotal: number
  modules: string[]
  kickOffDate: string
  goLiveDate: string
  blocker?: string
}

export interface ImplementationProject {
  id: string
  companyId: string
  companyName: string
  owner: string
  phase: "FOUNDATION" | "MIGRATION" | "AUTOMATION" | "ENABLEMENT" | "HYPERCARE"
  status: "in_progress" | "blocked" | "scheduled" | "completed"
  progress: number
  nextMilestone: string
  modules: string[]
  risk: "low" | "medium" | "high"
}

export interface IntegrationConnector {
  id: string
  name: string
  category: "COMMUNICATION" | "FINANCE" | "ATTENDANCE" | "HRIS" | "AUTH" | "AI"
  status: "connected" | "configured" | "degraded" | "disabled"
  syncHealth: "healthy" | "watch" | "critical"
  credentialOwner: string
  lastSync: string
  tenantsConnected: number
  optionality: "core" | "optional" | "enterprise"
}

export interface AiPolicy {
  id: string
  capability: string
  model: string
  owner: string
  status: "active" | "review" | "paused"
  monthlyCredits: number
  usedCredits: number
  fallbackRate: number
  guardrailVersion: string
}

export interface AiIncident {
  id: string
  capability: string
  severity: "medium" | "high" | "critical"
  status: "open" | "resolved" | "review"
  detectedAt: string
  summary: string
}

export interface ComplianceException {
  id: string
  companyId: string
  companyName: string
  area: "PAYROLL" | "SECURITY" | "DATA_RETENTION" | "WORKFLOW" | "BILLING"
  severity: "medium" | "high" | "critical"
  status: "open" | "review" | "resolved"
  owner: string
  dueDate: string
  description: string
}

export interface NotificationTemplate {
  id: string
  name: string
  audience: string
  channel: "EMAIL" | "WHATSAPP" | "PUSH" | "IN_APP"
  status: "active" | "draft" | "paused"
  lastUpdated: string
}

export interface NotificationQueueItem {
  id: string
  title: string
  channel: "EMAIL" | "WHATSAPP" | "PUSH" | "IN_APP"
  status: "queued" | "processing" | "sent" | "failed"
  audience: string
  triggeredAt: string
}

export interface ChannelRule {
  id: string
  channel: "EMAIL" | "WHATSAPP" | "PUSH" | "IN_APP"
  status: "active" | "paused"
  dailyLimit: number
  failureRate: number
  quietHours: string
}

export interface CustomerHealthAccount {
  id: string
  companyId: string
  companyName: string
  csm: string
  plan: string
  health: "healthy" | "watch" | "at_risk" | "critical"
  renewalDate: string
  productAdoption: number
  supportLoad: number
  paymentRisk: "low" | "medium" | "high"
  lastTouchpoint: string
}

export interface IncidentRecord {
  id: string
  title: string
  severity: "medium" | "high" | "critical"
  status: "open" | "review" | "resolved"
  commander: string
  startedAt: string
  impactedModules: string[]
  slaMinutes: number
  updateCount: number
}

export interface SlaQueue {
  id: string
  queue: string
  targetMinutes: number
  actualMinutes: number
  owner: string
  status: "healthy" | "watch" | "critical"
}

export const analyticsReports: AnalyticsReport[] = [
  {
    id: "report-1",
    name: "Executive Revenue Digest",
    module: "Billing",
    owner: "Finance Ops",
    frequency: "WEEKLY",
    status: "scheduled",
    lastRun: "2026-03-29 09:00",
    nextRun: "2026-04-05 09:00",
    recipients: 12,
  },
  {
    id: "report-2",
    name: "Customer Risk Watchlist",
    module: "Customer Health",
    owner: "Success Operations",
    frequency: "DAILY",
    status: "scheduled",
    lastRun: "2026-03-30 08:00",
    nextRun: "2026-03-31 08:00",
    recipients: 8,
  },
  {
    id: "report-3",
    name: "AI Usage Governance Pack",
    module: "AI Governance",
    owner: "Platform PMO",
    frequency: "MONTHLY",
    status: "paused",
    lastRun: "2026-03-01 07:30",
    nextRun: "2026-04-01 07:30",
    recipients: 5,
  },
  {
    id: "report-4",
    name: "Implementation Delivery Review",
    module: "Implementation",
    owner: "Implementation PMO",
    frequency: "WEEKLY",
    status: "draft",
    lastRun: "Not run",
    nextRun: "Pending schedule",
    recipients: 0,
  },
]

export const analyticsSignals: AnalyticsSignal[] = [
  {
    id: "signal-1",
    title: "Renewal risk concentrated in Growth tier",
    description: "Seven Growth tenants have low adoption and elevated payment friction ahead of the next renewal window.",
    severity: "critical",
    href: "/customer-health",
  },
  {
    id: "signal-2",
    title: "Payroll-related support load is rising",
    description: "Payroll tickets grew 18 percent week over week, mostly from attendance sync delays.",
    severity: "watch",
    href: "/incident-monitor",
  },
  {
    id: "signal-3",
    title: "Notification delivery remains stable",
    description: "Email and in-app delivery stayed above 99 percent with no channel throttling last week.",
    severity: "healthy",
    href: "/notification-center",
  },
]

export const tenantOnboardingWorkspaces: TenantOnboardingWorkspace[] = [
  {
    id: "onb-1",
    companyId: "comp-004",
    companyName: "EduPro Solutions",
    workspace: "edupro.saasa.app",
    planName: "Starter",
    owner: "Mira Joshi",
    implementationOwner: "Rohan Mehta",
    stage: "CONFIGURATION",
    status: "in_progress",
    tasksCompleted: 8,
    tasksTotal: 12,
    modules: ["Recruitment", "Core HR"],
    kickOffDate: "2026-03-18",
    goLiveDate: "2026-04-08",
  },
  {
    id: "onb-2",
    companyId: "comp-014",
    companyName: "SteelWorks",
    workspace: "steelworks.saasa.app",
    planName: "Starter",
    owner: "Nora Finch",
    implementationOwner: "Aman Verma",
    stage: "KYC",
    status: "blocked",
    tasksCompleted: 3,
    tasksTotal: 10,
    modules: ["Core HR"],
    kickOffDate: "2026-03-20",
    goLiveDate: "2026-04-15",
    blocker: "Billing contact has not completed mandate authorization.",
  },
  {
    id: "onb-3",
    companyId: "comp-019",
    companyName: "Wellness Clinic",
    workspace: "wellness-clinic.saasa.app",
    planName: "Starter",
    owner: "Mira Joshi",
    implementationOwner: "Rohan Mehta",
    stage: "READY",
    status: "pending",
    tasksCompleted: 11,
    tasksTotal: 12,
    modules: ["Core HR", "Attendance"],
    kickOffDate: "2026-03-10",
    goLiveDate: "2026-04-01",
  },
  {
    id: "onb-4",
    companyId: "comp-006",
    companyName: "FinTrust Bank",
    workspace: "fintrust.saasa.app",
    planName: "Enterprise",
    owner: "Aman Verma",
    implementationOwner: "Priya Talwar",
    stage: "LIVE",
    status: "completed",
    tasksCompleted: 16,
    tasksTotal: 16,
    modules: ["Core HR", "Payroll", "Analytics"],
    kickOffDate: "2026-02-01",
    goLiveDate: "2026-03-01",
  },
]

export const implementationProjects: ImplementationProject[] = [
  {
    id: "impl-1",
    companyId: "comp-001",
    companyName: "Acme Healthcare",
    owner: "Priya Talwar",
    phase: "AUTOMATION",
    status: "in_progress",
    progress: 72,
    nextMilestone: "Payroll automation UAT",
    modules: ["Payroll", "Analytics"],
    risk: "medium",
  },
  {
    id: "impl-2",
    companyId: "comp-009",
    companyName: "CloudNet Systems",
    owner: "Rohan Mehta",
    phase: "MIGRATION",
    status: "blocked",
    progress: 41,
    nextMilestone: "Historical employee import",
    modules: ["Core HR", "Recruitment", "LMS"],
    risk: "high",
  },
  {
    id: "impl-3",
    companyId: "comp-016",
    companyName: "Future University",
    owner: "Aman Verma",
    phase: "ENABLEMENT",
    status: "scheduled",
    progress: 18,
    nextMilestone: "Department admin training",
    modules: ["Recruitment", "Analytics"],
    risk: "low",
  },
  {
    id: "impl-4",
    companyId: "comp-020",
    companyName: "BuildIt Construction",
    owner: "Mira Joshi",
    phase: "HYPERCARE",
    status: "completed",
    progress: 100,
    nextMilestone: "Close delivery program",
    modules: ["Core HR", "Payroll"],
    risk: "low",
  },
]

export const integrationConnectors: IntegrationConnector[] = [
  {
    id: "int-1",
    name: "Razorpay Billing Gateway",
    category: "FINANCE",
    status: "connected",
    syncHealth: "healthy",
    credentialOwner: "SAASA HQ",
    lastSync: "2026-03-30 09:10",
    tenantsConnected: 124,
    optionality: "core",
  },
  {
    id: "int-2",
    name: "Resend Transactional Email",
    category: "COMMUNICATION",
    status: "connected",
    syncHealth: "healthy",
    credentialOwner: "SAASA HQ",
    lastSync: "2026-03-30 09:12",
    tenantsConnected: 248,
    optionality: "core",
  },
  {
    id: "int-3",
    name: "WhatsApp Business Messaging",
    category: "COMMUNICATION",
    status: "configured",
    syncHealth: "watch",
    credentialOwner: "Tenant managed",
    lastSync: "2026-03-29 19:45",
    tenantsConnected: 38,
    optionality: "optional",
  },
  {
    id: "int-4",
    name: "Tally Payroll Export",
    category: "FINANCE",
    status: "degraded",
    syncHealth: "critical",
    credentialOwner: "Tenant managed",
    lastSync: "2026-03-28 11:20",
    tenantsConnected: 16,
    optionality: "enterprise",
  },
  {
    id: "int-5",
    name: "OpenAI Intelligence Layer",
    category: "AI",
    status: "connected",
    syncHealth: "healthy",
    credentialOwner: "SAASA HQ",
    lastSync: "2026-03-30 09:08",
    tenantsConnected: 248,
    optionality: "core",
  },
]

export const aiPolicies: AiPolicy[] = [
  {
    id: "ai-1",
    capability: "Resume Scoring",
    model: "gpt-5.4-mini",
    owner: "AI Platform",
    status: "active",
    monthlyCredits: 300000,
    usedCredits: 228400,
    fallbackRate: 2.1,
    guardrailVersion: "v3.2",
  },
  {
    id: "ai-2",
    capability: "Proposal Summaries",
    model: "gpt-5.4-mini",
    owner: "Revenue Ops",
    status: "review",
    monthlyCredits: 40000,
    usedCredits: 30220,
    fallbackRate: 4.9,
    guardrailVersion: "v2.8",
  },
  {
    id: "ai-3",
    capability: "Compliance Exception Triage",
    model: "gpt-5.4",
    owner: "Security Ops",
    status: "paused",
    monthlyCredits: 15000,
    usedCredits: 1800,
    fallbackRate: 0.4,
    guardrailVersion: "v1.4",
  },
]

export const aiIncidents: AiIncident[] = [
  {
    id: "ai-inc-1",
    capability: "Resume Scoring",
    severity: "high",
    status: "review",
    detectedAt: "2026-03-29 14:10",
    summary: "Confidence scores spiked unexpectedly after a guardrail update for hospitality roles.",
  },
  {
    id: "ai-inc-2",
    capability: "Proposal Summaries",
    severity: "medium",
    status: "resolved",
    detectedAt: "2026-03-27 10:05",
    summary: "Summary output exceeded internal length guidance for enterprise deal notes.",
  },
  {
    id: "ai-inc-3",
    capability: "Compliance Exception Triage",
    severity: "critical",
    status: "open",
    detectedAt: "2026-03-30 08:22",
    summary: "Fallback routing failed for two billing-related compliance alerts after provider throttling.",
  },
]

export const complianceExceptions: ComplianceException[] = [
  {
    id: "comp-ex-1",
    companyId: "comp-002",
    companyName: "Global Manufacturing Inc",
    area: "BILLING",
    severity: "critical",
    status: "open",
    owner: "Collections Ops",
    dueDate: "2026-04-01",
    description: "Past-due subscription exceeded grace policy and needs manual suspension review.",
  },
  {
    id: "comp-ex-2",
    companyId: "comp-006",
    companyName: "FinTrust Bank",
    area: "SECURITY",
    severity: "high",
    status: "review",
    owner: "Security Ops",
    dueDate: "2026-04-02",
    description: "Support impersonation session exceeded the approved observation window.",
  },
  {
    id: "comp-ex-3",
    companyId: "comp-015",
    companyName: "DevOps Ninjas",
    area: "PAYROLL",
    severity: "high",
    status: "open",
    owner: "Payroll Success",
    dueDate: "2026-03-31",
    description: "Payroll run is overdue and attendance sync is incomplete for the current cycle.",
  },
  {
    id: "comp-ex-4",
    companyId: "comp-004",
    companyName: "EduPro Solutions",
    area: "WORKFLOW",
    severity: "medium",
    status: "resolved",
    owner: "Implementation PMO",
    dueDate: "2026-03-28",
    description: "Onboarding launch checklist was missing final manager approval.",
  },
]

export const notificationTemplates: NotificationTemplate[] = [
  {
    id: "tmpl-1",
    name: "Renewal Reminder",
    audience: "Company Owner",
    channel: "EMAIL",
    status: "active",
    lastUpdated: "2026-03-28",
  },
  {
    id: "tmpl-2",
    name: "Payment Failure Nudge",
    audience: "Finance Contact",
    channel: "WHATSAPP",
    status: "active",
    lastUpdated: "2026-03-26",
  },
  {
    id: "tmpl-3",
    name: "Implementation Kickoff",
    audience: "Implementation Stakeholders",
    channel: "EMAIL",
    status: "draft",
    lastUpdated: "2026-03-25",
  },
  {
    id: "tmpl-4",
    name: "Compliance Escalation",
    audience: "Security and Billing Ops",
    channel: "IN_APP",
    status: "paused",
    lastUpdated: "2026-03-21",
  },
]

export const notificationQueue: NotificationQueueItem[] = [
  {
    id: "queue-1",
    title: "Weekly customer health digest",
    channel: "EMAIL",
    status: "queued",
    audience: "Success leadership",
    triggeredAt: "2026-03-30 09:15",
  },
  {
    id: "queue-2",
    title: "Payment retry reminder",
    channel: "WHATSAPP",
    status: "processing",
    audience: "Past-due finance contacts",
    triggeredAt: "2026-03-30 09:10",
  },
  {
    id: "queue-3",
    title: "Security exception alert",
    channel: "IN_APP",
    status: "sent",
    audience: "Security ops",
    triggeredAt: "2026-03-30 08:55",
  },
  {
    id: "queue-4",
    title: "Implementation delay escalation",
    channel: "EMAIL",
    status: "failed",
    audience: "Implementation PMO",
    triggeredAt: "2026-03-30 08:20",
  },
]

export const channelRules: ChannelRule[] = [
  {
    id: "rule-1",
    channel: "EMAIL",
    status: "active",
    dailyLimit: 50000,
    failureRate: 0.7,
    quietHours: "23:00 - 06:00",
  },
  {
    id: "rule-2",
    channel: "WHATSAPP",
    status: "active",
    dailyLimit: 12000,
    failureRate: 1.9,
    quietHours: "22:00 - 08:00",
  },
  {
    id: "rule-3",
    channel: "PUSH",
    status: "paused",
    dailyLimit: 30000,
    failureRate: 0.3,
    quietHours: "00:00 - 06:00",
  },
]

export const customerHealthAccounts: CustomerHealthAccount[] = [
  {
    id: "health-1",
    companyId: "comp-001",
    companyName: "Acme Healthcare",
    csm: "Mira Joshi",
    plan: "Enterprise",
    health: "healthy",
    renewalDate: "2026-04-15",
    productAdoption: 86,
    supportLoad: 3,
    paymentRisk: "low",
    lastTouchpoint: "Quarterly business review completed",
  },
  {
    id: "health-2",
    companyId: "comp-002",
    companyName: "Global Manufacturing Inc",
    csm: "Aman Verma",
    plan: "Growth",
    health: "critical",
    renewalDate: "2026-04-01",
    productAdoption: 39,
    supportLoad: 11,
    paymentRisk: "high",
    lastTouchpoint: "Collections escalation pending owner call",
  },
  {
    id: "health-3",
    companyId: "comp-009",
    companyName: "CloudNet Systems",
    csm: "Rohan Mehta",
    plan: "Enterprise",
    health: "watch",
    renewalDate: "2026-05-15",
    productAdoption: 68,
    supportLoad: 6,
    paymentRisk: "medium",
    lastTouchpoint: "Migration risk review scheduled",
  },
  {
    id: "health-4",
    companyId: "comp-015",
    companyName: "DevOps Ninjas",
    csm: "Mira Joshi",
    plan: "Starter",
    health: "at_risk",
    renewalDate: "2026-04-12",
    productAdoption: 48,
    supportLoad: 7,
    paymentRisk: "high",
    lastTouchpoint: "Renewal save plan draft ready",
  },
]

export const incidentRecords: IncidentRecord[] = [
  {
    id: "inc-1",
    title: "Tally export delays for finance tenants",
    severity: "high",
    status: "open",
    commander: "Security Ops",
    startedAt: "2026-03-30 06:40",
    impactedModules: ["Payroll", "Integrations"],
    slaMinutes: 120,
    updateCount: 4,
  },
  {
    id: "inc-2",
    title: "WhatsApp delivery latency spike",
    severity: "medium",
    status: "review",
    commander: "Platform Support",
    startedAt: "2026-03-29 18:20",
    impactedModules: ["Notifications", "CRM"],
    slaMinutes: 180,
    updateCount: 3,
  },
  {
    id: "inc-3",
    title: "Audit export timeout resolved",
    severity: "medium",
    status: "resolved",
    commander: "Platform Engineering",
    startedAt: "2026-03-28 14:10",
    impactedModules: ["Audit Logs"],
    slaMinutes: 90,
    updateCount: 5,
  },
]

export const slaQueues: SlaQueue[] = [
  {
    id: "sla-1",
    queue: "Billing exceptions",
    targetMinutes: 60,
    actualMinutes: 44,
    owner: "Collections Ops",
    status: "healthy",
  },
  {
    id: "sla-2",
    queue: "Critical support incidents",
    targetMinutes: 30,
    actualMinutes: 37,
    owner: "Platform Support",
    status: "watch",
  },
  {
    id: "sla-3",
    queue: "Security escalations",
    targetMinutes: 45,
    actualMinutes: 71,
    owner: "Security Ops",
    status: "critical",
  },
]
