"use client";

import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CONTROL_ROOM_ENTITY_COOKIE,
  ControlRoomEntityIndex,
  serializeControlRoomEntityIndex,
} from "@/lib/control-room-entity-index";
import {
  createDealFromLead,
  createProposalFromLead,
  getSubscriptionPlanFromProposal,
} from "@/lib/crm-utils";
import { mockCompanies } from "@/lib/mock/companies-data";
import {
  buildCompanyAuditEntries,
  buildCompanySubscription,
  buildCompanyWorkspaceUsers,
} from "@/lib/mock/company-workspace-data";
import {
  analyticsReports,
  analyticsSignals,
  aiIncidents,
  aiPolicies,
  channelRules,
  complianceExceptions,
  customerHealthAccounts,
  implementationProjects,
  incidentRecords,
  integrationConnectors,
  notificationQueue,
  notificationTemplates,
  slaQueues,
  tenantOnboardingWorkspaces,
  type AiIncident,
  type AiPolicy,
  type AnalyticsReport,
  type ChannelRule,
  type ComplianceException,
  type CustomerHealthAccount,
  type ImplementationProject,
  type IncidentRecord,
  type IntegrationConnector,
  type NotificationQueueItem,
  type NotificationTemplate,
  type SlaQueue,
  type TenantOnboardingWorkspace,
} from "@/lib/mock/control-room-ops-data";
import { dealsData } from "@/lib/mock/deals-data";
import { mockInvoices } from "@/lib/mock/invoices-data";
import { mockLeads } from "@/lib/mock/leads-data";
import { modulesData } from "@/lib/mock/modules-data";
import { mockPayments } from "@/lib/mock/payments-data";
import { mockPlans } from "@/lib/mock/plans-data";
import { proposalsData } from "@/lib/mock/proposals-data";
import { rolesData } from "@/lib/mock/roles-data";
import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { ticketsData } from "@/lib/mock/tickets-data";
import { Company, SubscriptionStatus as CompanySubscriptionStatus } from "@/lib/types/company";
import { CompanyAuditEntry, CompanyWorkspaceUser } from "@/lib/types/company-workspace";
import { Deal } from "@/lib/types/deal";
import { Invoice } from "@/lib/types/invoice";
import { Lead } from "@/lib/types/lead";
import { PlatformModule } from "@/lib/types/module";
import { Payment } from "@/lib/types/payment";
import { Plan } from "@/lib/types/plan";
import { Proposal } from "@/lib/types/proposal";
import { Role } from "@/lib/types/role";
import { Subscription } from "@/lib/types/subscription";
import { Ticket } from "@/lib/types/ticket";

const STORAGE_KEY = "saasa-control-room-state-v2";

export interface DealActivityRecord {
  id: string;
  dealId: string;
  type: "CALL" | "EMAIL" | "MEETING" | "TASK" | "NOTE" | "DEMO";
  title: string;
  description: string;
  dueDate?: string;
  createdAt: string;
  owner: string;
  status: "scheduled" | "completed";
}

export interface DealNoteRecord {
  id: string;
  dealId: string;
  content: string;
  author: string;
  createdAt: string;
}

export interface DealActivityInput {
  type: DealActivityRecord["type"];
  title: string;
  description: string;
  dueDate?: string;
  owner?: string;
  status?: DealActivityRecord["status"];
}

export interface QuickCreateCompanyInput {
  companyName: string;
  workspace: string;
  contactName: string;
  contactEmail: string;
}

export interface QuickCreatePlanInput {
  name: string;
  code: string;
  monthlyPrice: number;
  yearlyPrice: number;
}

export interface LeadConversionInput {
  plan: string;
  billingCycle: "Monthly" | "Yearly";
  trialDays?: string;
  paymentMethod?: string;
}

export interface ProposalSubscriptionInput {
  workspace: string;
  plan: string;
  activationStatus: "ACTIVE" | "TRIAL";
}

export interface ControlRoomStoreState {
  companies: Company[];
  companyWorkspaceSubscriptions: Record<string, Subscription>;
  companyWorkspaceUsers: Record<string, CompanyWorkspaceUser[]>;
  companyAuditLogs: Record<string, CompanyAuditEntry[]>;
  subscriptions: Subscription[];
  invoices: Invoice[];
  payments: Payment[];
  modules: PlatformModule[];
  plans: Plan[];
  leads: Lead[];
  deals: Deal[];
  proposals: Proposal[];
  proposalNotes: Record<string, string[]>;
  dealActivities: Record<string, DealActivityRecord[]>;
  dealNotes: Record<string, DealNoteRecord[]>;
  tickets: Ticket[];
  roles: Role[];
  analyticsReports: typeof analyticsReports;
  analyticsSignals: typeof analyticsSignals;
  tenantOnboardingWorkspaces: TenantOnboardingWorkspace[];
  implementationProjects: ImplementationProject[];
  integrationConnectors: IntegrationConnector[];
  aiPolicies: AiPolicy[];
  aiIncidents: AiIncident[];
  complianceExceptions: ComplianceException[];
  notificationTemplates: NotificationTemplate[];
  notificationQueue: NotificationQueueItem[];
  channelRules: ChannelRule[];
  customerHealthAccounts: CustomerHealthAccount[];
  incidentRecords: IncidentRecord[];
  slaQueues: SlaQueue[];
}

interface ControlRoomStoreContextValue {
  hydrated: boolean;
  state: ControlRoomStoreState;
  entityIndex: ControlRoomEntityIndex;
  createQuickCompany: (input: QuickCreateCompanyInput) => Company;
  createQuickPlan: (input: QuickCreatePlanInput) => Plan;
  addCompany: (
    company: Company,
    options?: {
      createWorkspaceSeed?: boolean;
      createCommercialState?: boolean;
      planName?: string;
      billingCycle?: Subscription["billingCycle"];
      subscriptionStatus?: Subscription["status"];
      paymentMethod?: string;
    }
  ) => Company;
  updateCompany: (companyId: string, updater: Partial<Company> | ((current: Company) => Company)) => void;
  deleteCompany: (companyId: string) => void;
  replaceCompanyWorkspaceSubscription: (companyId: string, subscription: Subscription) => void;
  updateCompanyWorkspaceUsers: (
    companyId: string,
    updater: (current: CompanyWorkspaceUser[]) => CompanyWorkspaceUser[]
  ) => void;
  appendCompanyAuditLog: (companyId: string, entry: Omit<CompanyAuditEntry, "id" | "timestamp">) => void;
  addSubscription: (subscription: Subscription) => Subscription;
  updateSubscription: (
    subscriptionId: string,
    updater: Partial<Subscription> | ((current: Subscription) => Subscription)
  ) => void;
  deleteSubscription: (subscriptionId: string) => void;
  addInvoice: (invoice: Invoice) => Invoice;
  updateInvoice: (
    invoiceId: string,
    updater: Partial<Invoice> | ((current: Invoice) => Invoice)
  ) => void;
  deleteInvoice: (invoiceId: string) => void;
  addPayment: (payment: Payment) => Payment;
  updatePayment: (
    paymentId: string,
    updater: Partial<Payment> | ((current: Payment) => Payment)
  ) => void;
  deletePayment: (paymentId: string) => void;
  addTicket: (ticket: Ticket) => Ticket;
  updateTicket: (
    ticketId: string,
    updater: Partial<Ticket> | ((current: Ticket) => Ticket)
  ) => void;
  deleteTicket: (ticketId: string) => void;
  addRole: (role: Role) => Role;
  updateRole: (roleId: string, updater: Partial<Role> | ((current: Role) => Role)) => void;
  deleteRole: (roleId: string) => void;
  addModule: (module: PlatformModule) => PlatformModule;
  updateModule: (
    moduleId: string,
    updater: Partial<PlatformModule> | ((current: PlatformModule) => PlatformModule)
  ) => void;
  addPlan: (plan: Plan) => Plan;
  updatePlan: (planId: string, updater: Partial<Plan> | ((current: Plan) => Plan)) => void;
  deletePlan: (planId: string) => void;
  addLead: (lead: Lead) => Lead;
  updateLead: (leadId: string, updater: Partial<Lead> | ((current: Lead) => Lead)) => void;
  deleteLead: (leadId: string) => void;
  addDeal: (deal: Deal) => Deal;
  replaceDeals: (deals: Deal[]) => void;
  createDealFromLeadRecord: (leadId: string) => Deal | null;
  createProposalFromLeadRecord: (leadId: string) => Proposal | null;
  convertLeadToCustomer: (leadId: string, input: LeadConversionInput) => {
    company: Company;
    subscription: Subscription;
  } | null;
  updateDeal: (dealId: string, updater: Partial<Deal> | ((current: Deal) => Deal)) => void;
  deleteDeal: (dealId: string) => void;
  addDealActivity: (dealId: string, input: DealActivityInput) => DealActivityRecord | null;
  addDealNote: (dealId: string, note: string, author?: string) => DealNoteRecord | null;
  markDealWon: (dealId: string) => { deal: Deal; company: Company | null; subscription: Subscription | null } | null;
  updateProposal: (proposalId: string, updater: Partial<Proposal> | ((current: Proposal) => Proposal)) => void;
  addProposal: (proposal: Proposal) => Proposal;
  deleteProposal: (proposalId: string) => void;
  addProposalNote: (proposalId: string, note: string) => void;
  convertProposalToSubscription: (proposalId: string, input: ProposalSubscriptionInput) => {
    proposal: Proposal;
    company: Company;
    subscription: Subscription;
  } | null;
  addAnalyticsReport: (report: AnalyticsReport) => AnalyticsReport;
  updateAnalyticsReport: (
    reportId: string,
    updater: Partial<AnalyticsReport> | ((current: AnalyticsReport) => AnalyticsReport)
  ) => void;
  addTenantOnboardingWorkspace: (workspace: TenantOnboardingWorkspace) => TenantOnboardingWorkspace;
  updateTenantOnboardingWorkspace: (
    workspaceId: string,
    updater: Partial<TenantOnboardingWorkspace> | ((current: TenantOnboardingWorkspace) => TenantOnboardingWorkspace)
  ) => void;
  addImplementationProject: (project: ImplementationProject) => ImplementationProject;
  updateImplementationProject: (
    projectId: string,
    updater: Partial<ImplementationProject> | ((current: ImplementationProject) => ImplementationProject)
  ) => void;
  updateCustomerHealthAccount: (
    accountId: string,
    updater: Partial<CustomerHealthAccount> | ((current: CustomerHealthAccount) => CustomerHealthAccount)
  ) => void;
  updateComplianceException: (
    exceptionId: string,
    updater: Partial<ComplianceException> | ((current: ComplianceException) => ComplianceException)
  ) => void;
  addNotificationTemplate: (template: NotificationTemplate) => NotificationTemplate;
  updateNotificationTemplate: (
    templateId: string,
    updater: Partial<NotificationTemplate> | ((current: NotificationTemplate) => NotificationTemplate)
  ) => void;
  addNotificationQueueItem: (item: NotificationQueueItem) => NotificationQueueItem;
  updateNotificationQueueItem: (
    itemId: string,
    updater: Partial<NotificationQueueItem> | ((current: NotificationQueueItem) => NotificationQueueItem)
  ) => void;
  updateChannelRule: (
    ruleId: string,
    updater: Partial<ChannelRule> | ((current: ChannelRule) => ChannelRule)
  ) => void;
  addIncidentRecord: (incident: IncidentRecord) => IncidentRecord;
  updateIncidentRecord: (
    incidentId: string,
    updater: Partial<IncidentRecord> | ((current: IncidentRecord) => IncidentRecord)
  ) => void;
}

const ControlRoomStoreContext = createContext<ControlRoomStoreContextValue | null>(null);

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function daysFromToday(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function sanitizeText(value: string) {
  return value
    .replace(/â€¢â€¢â€¢â€¢/g, "****")
    .replace(/â€¢/g, "-")
    .replace(/Â·/g, "-")
    .replace(/â€”/g, "-");
}

function normalizePlanName(planName: string) {
  return planName === "Pro" ? "Growth" : planName;
}

function formatWorkspace(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function controlRoomMap<T extends object>(items: T[]) {
  return items.map((item) => ({ ...item }));
}

function buildEntityIndex(state: ControlRoomStoreState): ControlRoomEntityIndex {
  return {
    companies: state.companies.map((item) => item.id),
    deals: state.deals.map((item) => item.id),
    subscriptions: state.subscriptions.map((item) => item.id),
    invoices: state.invoices.map((item) => item.id),
    payments: state.payments.map((item) => item.id),
    modules: state.modules.map((item) => item.id),
    plans: state.plans.map((item) => item.id),
    leads: state.leads.map((item) => item.id),
    proposals: state.proposals.map((item) => item.id),
    tickets: state.tickets.map((item) => item.id),
    roles: state.roles.map((item) => item.id),
  };
}

function resolveUpdater<T>(current: T, updater: Partial<T> | ((item: T) => T)) {
  if (typeof updater === "function") {
    return updater(current);
  }

  return { ...current, ...updater };
}

function buildInitialDealActivities(deal: Deal): DealActivityRecord[] {
  return [
    {
      id: createId("activity"),
      dealId: deal.id,
      type: "EMAIL",
      title: "Proposal follow-up",
      description: `Shared pricing context with ${deal.companyName} and waiting for feedback on scope.`,
      createdAt: new Date(deal.createdAt).toISOString(),
      owner: deal.owner,
      status: "completed",
    },
    {
      id: createId("activity"),
      dealId: deal.id,
      type: "MEETING",
      title: "Commercial review",
      description: `Aligned stakeholders on modules: ${deal.modulesInterested.join(", ")}.`,
      dueDate: deal.expectedCloseDate,
      createdAt: new Date().toISOString(),
      owner: deal.owner,
      status: deal.stage === "CLOSED_WON" || deal.stage === "CLOSED_LOST" ? "completed" : "scheduled",
    },
  ];
}

function buildInitialDealNotes(deal: Deal): DealNoteRecord[] {
  return [
    {
      id: createId("deal-note"),
      dealId: deal.id,
      content: `Commercial summary captured for ${deal.companyName}. Priority is ${
        deal.priority ?? "Medium"
      } and value is $${deal.value.toLocaleString()}.`,
      author: deal.owner,
      createdAt: new Date(deal.createdAt).toISOString(),
    },
  ];
}

function buildPlanFromQuickCreate(input: QuickCreatePlanInput): Plan {
  return {
    id: createId("plan"),
    name: input.name,
    code: input.code.toUpperCase(),
    description: `${input.name} created from the dashboard quick-create flow.`,
    monthlyPrice: input.monthlyPrice,
    yearlyPrice: input.yearlyPrice,
    setupFee: 0,
    includedUsers: 25,
    extraUserPrice: 4,
    storageLimit: 25,
    aiCredits: 250,
    whatsappCredits: 1000,
    trialDays: 14,
    status: "DRAFT",
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    activeSubscriptions: 0,
    softLimitEnabled: true,
    hardLimitEnabled: false,
    modulesIncluded: ["Core HR"],
    modules: [
      { moduleId: "core_hr", name: "Core HR", enabled: true, isPremium: false },
      { moduleId: "recruitment", name: "Recruitment", enabled: false, isPremium: false },
      { moduleId: "payroll", name: "Payroll", enabled: false, isPremium: true },
      { moduleId: "analytics", name: "Analytics", enabled: false, isPremium: true },
    ],
    addOns: [],
    usageRules: {
      usersLimitBehavior: "NOTIFY",
      storageLimitBehavior: "NOTIFY",
      aiCreditsLimitBehavior: "NOTIFY",
      gracePeriodDays: 7,
      autoUpgradeSuggestion: true,
    },
    billingIntegration: {},
    versionHistory: [
      {
        version: 1,
        changedAt: new Date().toISOString(),
        changedBy: "Control Room",
        changes: "Plan created from quick-create flow.",
        snapshot: {
          monthlyPrice: input.monthlyPrice,
          yearlyPrice: input.yearlyPrice,
          modulesIncluded: ["Core HR"],
        },
      },
    ],
  };
}

function buildCompanyFromQuickCreate(input: QuickCreateCompanyInput, plans: Plan[]): Company {
  const selectedPlan = plans.find((plan) => plan.status === "ACTIVE") ?? plans[0];

  return {
    id: createId("comp"),
    companyName: input.companyName,
    workspace: formatWorkspace(input.workspace),
    industry: "Technology",
    country: "United States",
    companySize: "10-50",
    contactName: input.contactName,
    contactEmail: input.contactEmail,
    contactPhone: "Pending",
    plan: selectedPlan?.name ?? "Growth",
    activeModules: selectedPlan?.modulesIncluded ?? ["Core HR"],
    usersCount: 1,
    subscriptionStatus: "TRIAL",
    renewalDate: daysFromToday(14),
    createdAt: new Date().toISOString(),
    healthScore: 72,
  };
}

function sanitizeSubscription(subscription: Subscription): Subscription {
  return {
    ...subscription,
    paymentMethod: subscription.paymentMethod
      ? sanitizeText(subscription.paymentMethod)
      : subscription.paymentMethod,
    activityLogs: subscription.activityLogs.map((item) => ({
      ...item,
      description: sanitizeText(item.description),
    })),
  };
}

function sanitizeInvoice(invoice: Invoice): Invoice {
  return {
    ...invoice,
    lineItems: invoice.lineItems.map((item) => ({
      ...item,
      name: sanitizeText(item.name),
      description: item.description ? sanitizeText(item.description) : item.description,
    })),
    notes: invoice.notes ? sanitizeText(invoice.notes) : invoice.notes,
  };
}

function getPlanByName(plans: Plan[], planName: string) {
  const normalizedName = normalizePlanName(planName);
  return plans.find((item) => item.name === normalizedName) ?? plans[0];
}

function buildBillingSubscription(
  company: Company,
  plans: Plan[],
  options?: {
    planName?: string;
    billingCycle?: Subscription["billingCycle"];
    status?: Subscription["status"];
    paymentMethod?: string;
    modules?: string[];
    usersCount?: number;
  }
): Subscription {
  const plan = getPlanByName(plans, options?.planName ?? company.plan);
  const billingCycle = options?.billingCycle ?? "MONTHLY";
  const status = options?.status ?? company.subscriptionStatus;
  const amount = billingCycle === "YEARLY" ? plan.yearlyPrice : plan.monthlyPrice;
  const usersUsed = options?.usersCount ?? Math.max(company.usersCount, 1);
  const startDate = new Date().toISOString().slice(0, 10);
  const renewalDate = billingCycle === "YEARLY" ? daysFromToday(365) : daysFromToday(30);

  return {
    id: createId("sub"),
    companyId: company.id,
    companyName: company.companyName,
    plan: plan.name,
    planId: plan.id,
    modules:
      options?.modules && options.modules.length > 0
        ? options.modules
        : company.activeModules.length > 0
          ? company.activeModules
          : plan.modulesIncluded,
    addOns: [],
    usersLimit: plan.includedUsers,
    usersUsed,
    storageLimit: plan.storageLimit,
    storageUsed: 0,
    aiCreditsLimit: plan.aiCredits,
    aiCreditsUsed: 0,
    whatsappLimit: plan.whatsappCredits,
    whatsappUsed: 0,
    billingCycle,
    amount,
    mrr: billingCycle === "YEARLY" ? Math.round(amount / 12) : amount,
    startDate,
    renewalDate,
    trialEndDate: status === "TRIAL" ? daysFromToday(plan.trialDays) : undefined,
    status,
    autoRenew: status !== "CANCELLED",
    paymentMethod: options?.paymentMethod ? sanitizeText(options.paymentMethod) : undefined,
    lastPaymentDate: status === "ACTIVE" ? startDate : undefined,
    lastPaymentStatus: status === "PAST_DUE" ? "FAILED" : status === "ACTIVE" ? "SUCCESS" : "PENDING",
    invoices: [],
    activityLogs: [
      {
        id: createId("sub-log"),
        type: "STATUS_CHANGE",
        description:
          status === "TRIAL"
            ? "Trial subscription created from Control Room."
            : "Subscription created from Control Room.",
        performedBy: "Control Room",
        timestamp: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
  };
}

function buildCompanyFromLead(lead: Lead, planName: string): Company {
  return {
    id: createId("comp"),
    companyName: lead.companyName,
    workspace: formatWorkspace(lead.companyName),
    industry: lead.industry,
    country: lead.country,
    companySize:
      lead.expectedUsers >= 200
        ? "500-1000"
        : lead.expectedUsers >= 50
          ? "100-500"
          : "10-50",
    contactName: lead.leadName,
    contactEmail: lead.email,
    contactPhone: lead.phone,
    plan: normalizePlanName(planName),
    activeModules: lead.interestedModules.length > 0 ? lead.interestedModules : ["Core HR"],
    usersCount: 1,
    subscriptionStatus: "TRIAL",
    renewalDate: daysFromToday(14),
    createdAt: new Date().toISOString(),
    healthScore: 76,
  };
}

function buildTenantOnboardingWorkspace(
  company: Company,
  planName: string
): TenantOnboardingWorkspace {
  return {
    id: createId("onb"),
    companyId: company.id,
    companyName: company.companyName,
    workspace: `${company.workspace}.saasa.app`,
    planName,
    owner: company.contactName,
    implementationOwner: "Implementation PMO",
    stage: "DISCOVERY",
    status: "pending",
    tasksCompleted: 0,
    tasksTotal: 8,
    modules: company.activeModules,
    kickOffDate: daysFromToday(2),
    goLiveDate: daysFromToday(21),
  };
}

function buildImplementationProject(company: Company): ImplementationProject {
  return {
    id: createId("imp"),
    companyId: company.id,
    companyName: company.companyName,
    owner: "Implementation PMO",
    phase: "FOUNDATION",
    status: "scheduled",
    progress: 0,
    nextMilestone: "Kick-off scheduled",
    modules: company.activeModules,
    risk: "low",
  };
}

function buildCustomerHealthAccount(company: Company): CustomerHealthAccount {
  return {
    id: createId("health"),
    companyId: company.id,
    companyName: company.companyName,
    csm: "Customer Success Desk",
    plan: company.plan,
    health: company.subscriptionStatus === "PAST_DUE" ? "at_risk" : "watch",
    renewalDate: company.renewalDate,
    productAdoption: 18,
    supportLoad: 0,
    paymentRisk: company.subscriptionStatus === "PAST_DUE" ? "high" : "low",
    lastTouchpoint: "New onboarding workspace created",
  };
}

function buildNotificationQueueItem(
  title: string,
  audience: string,
  channel: NotificationQueueItem["channel"]
): NotificationQueueItem {
  return {
    id: createId("queue"),
    title,
    channel,
    status: "queued",
    audience,
    triggeredAt: new Date().toISOString(),
  };
}

function createInitialState(): ControlRoomStoreState {
  const companies = mockCompanies.map((company) => ({ ...company }));
  const companyWorkspaceSubscriptions = Object.fromEntries(
    companies.map((company) => [company.id, sanitizeSubscription(buildCompanySubscription(company))])
  );
  const companyWorkspaceUsers = Object.fromEntries(
    companies.map((company) => [company.id, buildCompanyWorkspaceUsers(company)])
  );
  const companyAuditLogs = Object.fromEntries(
    companies.map((company) => [
      company.id,
      buildCompanyAuditEntries(
        company,
        companyWorkspaceUsers[company.id],
        companyWorkspaceSubscriptions[company.id]
      ),
    ])
  );

  return {
    companies,
    companyWorkspaceSubscriptions,
    companyWorkspaceUsers,
    companyAuditLogs,
    subscriptions: subscriptionsData.map(sanitizeSubscription),
    invoices: mockInvoices.map(sanitizeInvoice),
    payments: mockPayments.map((payment) => ({
      ...payment,
      notes: payment.notes ? sanitizeText(payment.notes) : payment.notes,
    })),
    modules: modulesData.map((module) => ({ ...module })),
    plans: mockPlans.map((plan) => ({ ...plan })),
    leads: mockLeads.map((lead) => ({ ...lead })),
    deals: dealsData.map((deal) => ({ ...deal })),
    proposals: proposalsData.map((proposal) => ({ ...proposal })),
    proposalNotes: {},
    dealActivities: Object.fromEntries(
      dealsData.map((deal) => [deal.id, buildInitialDealActivities(deal)])
    ),
    dealNotes: Object.fromEntries(
      dealsData.map((deal) => [deal.id, buildInitialDealNotes(deal)])
    ),
    tickets: ticketsData.map((ticket) => ({ ...ticket })),
    roles: rolesData.map((role) => ({ ...role })),
    analyticsReports: controlRoomMap(analyticsReports),
    analyticsSignals: controlRoomMap(analyticsSignals),
    tenantOnboardingWorkspaces: controlRoomMap(tenantOnboardingWorkspaces),
    implementationProjects: controlRoomMap(implementationProjects),
    integrationConnectors: controlRoomMap(integrationConnectors),
    aiPolicies: controlRoomMap(aiPolicies),
    aiIncidents: controlRoomMap(aiIncidents),
    complianceExceptions: complianceExceptions.map((exception) => ({
      ...exception,
      description: sanitizeText(exception.description),
    })),
    notificationTemplates: controlRoomMap(notificationTemplates),
    notificationQueue: controlRoomMap(notificationQueue),
    channelRules: controlRoomMap(channelRules),
    customerHealthAccounts: controlRoomMap(customerHealthAccounts),
    incidentRecords: controlRoomMap(incidentRecords),
    slaQueues: controlRoomMap(slaQueues),
  };
}

export function ControlRoomStoreProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<ControlRoomStoreState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ControlRoomStoreState>;
        setState((current) => ({
          ...current,
          ...parsed,
        }));
      }
    } catch {
      // Ignore malformed persisted state and continue with defaults.
    } finally {
      setHydrated(true);
    }
  }, []);

  const entityIndex = useMemo(() => buildEntityIndex(state), [state]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    document.cookie = `${CONTROL_ROOM_ENTITY_COOKIE}=${serializeControlRoomEntityIndex(
      entityIndex
    )}; path=/; max-age=2592000; samesite=lax`;
  }, [entityIndex, hydrated, state]);

  const addCompany = useCallback<ControlRoomStoreContextValue["addCompany"]>(
    (company, options) => {
      const nextCompany = { ...company };

      setState((current) => {
        const companies = [
          nextCompany,
          ...current.companies.filter((item) => item.id !== nextCompany.id),
        ];
        let nextState: ControlRoomStoreState = { ...current, companies };

        if (options?.createWorkspaceSeed) {
          const workspaceSubscription = sanitizeSubscription(
            buildCompanySubscription(nextCompany)
          );
          const workspaceUsers = buildCompanyWorkspaceUsers(nextCompany);

          nextState = {
            ...nextState,
            companyWorkspaceSubscriptions: {
              ...nextState.companyWorkspaceSubscriptions,
              [nextCompany.id]: workspaceSubscription,
            },
            companyWorkspaceUsers: {
              ...nextState.companyWorkspaceUsers,
              [nextCompany.id]: workspaceUsers,
            },
            companyAuditLogs: {
              ...nextState.companyAuditLogs,
              [nextCompany.id]: buildCompanyAuditEntries(
                nextCompany,
                workspaceUsers,
                workspaceSubscription
              ),
            },
          };
        }

        if (options?.createCommercialState) {
          const subscription = buildBillingSubscription(nextCompany, current.plans, {
            planName: options.planName ?? nextCompany.plan,
            billingCycle: options.billingCycle,
            status: options.subscriptionStatus ?? nextCompany.subscriptionStatus,
            paymentMethod: options.paymentMethod,
          });

          nextState = {
            ...nextState,
            subscriptions: [subscription, ...nextState.subscriptions],
            tenantOnboardingWorkspaces: [
              buildTenantOnboardingWorkspace(nextCompany, subscription.plan),
              ...nextState.tenantOnboardingWorkspaces,
            ],
            implementationProjects: [
              buildImplementationProject(nextCompany),
              ...nextState.implementationProjects,
            ],
            customerHealthAccounts: [
              buildCustomerHealthAccount(nextCompany),
              ...nextState.customerHealthAccounts,
            ],
            notificationQueue: [
              buildNotificationQueueItem(
                `${nextCompany.companyName} workspace queued for launch`,
                "Implementation Team",
                "IN_APP"
              ),
              ...nextState.notificationQueue,
            ],
          };
        }

        return nextState;
      });

      return nextCompany;
    },
    []
  );

  const createQuickCompany = useCallback<
    ControlRoomStoreContextValue["createQuickCompany"]
  >(
    (input) => {
      const company = buildCompanyFromQuickCreate(input, state.plans);
      addCompany(company, {
        createWorkspaceSeed: true,
        createCommercialState: true,
        subscriptionStatus: "TRIAL",
        billingCycle: "MONTHLY",
      });
      return company;
    },
    [addCompany, state.plans]
  );

  const createQuickPlan = useCallback<
    ControlRoomStoreContextValue["createQuickPlan"]
  >((input) => {
    const plan = buildPlanFromQuickCreate(input);
    setState((current) => ({
      ...current,
      plans: [plan, ...current.plans],
    }));
    return plan;
  }, []);

  const updateCompany = useCallback<ControlRoomStoreContextValue["updateCompany"]>(
    (companyId, updater) => {
      setState((current) => ({
        ...current,
        companies: current.companies.map((company) =>
          company.id === companyId ? resolveUpdater(company, updater) : company
        ),
      }));
    },
    []
  );

  const deleteCompany = useCallback<ControlRoomStoreContextValue["deleteCompany"]>(
    (companyId) => {
      setState((current) => ({
        ...current,
        companies: current.companies.filter((company) => company.id !== companyId),
        companyWorkspaceSubscriptions: Object.fromEntries(
          Object.entries(current.companyWorkspaceSubscriptions).filter(([key]) => key !== companyId)
        ),
        companyWorkspaceUsers: Object.fromEntries(
          Object.entries(current.companyWorkspaceUsers).filter(([key]) => key !== companyId)
        ),
        companyAuditLogs: Object.fromEntries(
          Object.entries(current.companyAuditLogs).filter(([key]) => key !== companyId)
        ),
        tenantOnboardingWorkspaces: current.tenantOnboardingWorkspaces.filter(
          (workspace) => workspace.companyId !== companyId
        ),
        implementationProjects: current.implementationProjects.filter(
          (project) => project.companyId !== companyId
        ),
        customerHealthAccounts: current.customerHealthAccounts.filter(
          (account) => account.companyId !== companyId
        ),
      }));
    },
    []
  );

  const replaceCompanyWorkspaceSubscription = useCallback<
    ControlRoomStoreContextValue["replaceCompanyWorkspaceSubscription"]
  >((companyId, subscription) => {
    setState((current) => ({
      ...current,
      companyWorkspaceSubscriptions: {
        ...current.companyWorkspaceSubscriptions,
        [companyId]: sanitizeSubscription(subscription),
      },
    }));
  }, []);

  const updateCompanyWorkspaceUsers = useCallback<
    ControlRoomStoreContextValue["updateCompanyWorkspaceUsers"]
  >((companyId, updater) => {
    setState((current) => ({
      ...current,
      companyWorkspaceUsers: {
        ...current.companyWorkspaceUsers,
        [companyId]: updater(current.companyWorkspaceUsers[companyId] ?? []),
      },
    }));
  }, []);

  const appendCompanyAuditLog = useCallback<
    ControlRoomStoreContextValue["appendCompanyAuditLog"]
  >((companyId, entry) => {
    setState((current) => ({
      ...current,
      companyAuditLogs: {
        ...current.companyAuditLogs,
        [companyId]: [
          {
            id: createId("audit"),
            timestamp: new Date().toISOString(),
            ...entry,
          },
          ...(current.companyAuditLogs[companyId] ?? []),
        ],
      },
    }));
  }, []);

  const addSubscription = useCallback<ControlRoomStoreContextValue["addSubscription"]>((subscription) => {
    const nextSubscription = sanitizeSubscription(subscription);
    setState((current) => ({
      ...current,
      subscriptions: [
        nextSubscription,
        ...current.subscriptions.filter((item) => item.id !== nextSubscription.id),
      ],
    }));
    return nextSubscription;
  }, []);

  const updateSubscription = useCallback<
    ControlRoomStoreContextValue["updateSubscription"]
  >((subscriptionId, updater) => {
    setState((current) => ({
      ...current,
      subscriptions: current.subscriptions.map((subscription) =>
        subscription.id === subscriptionId
          ? sanitizeSubscription(resolveUpdater(subscription, updater))
          : subscription
      ),
    }));
  }, []);

  const deleteSubscription = useCallback<
    ControlRoomStoreContextValue["deleteSubscription"]
  >((subscriptionId) => {
    setState((current) => ({
      ...current,
      subscriptions: current.subscriptions.filter((subscription) => subscription.id !== subscriptionId),
    }));
  }, []);

  const addInvoice = useCallback<ControlRoomStoreContextValue["addInvoice"]>((invoice) => {
    const nextInvoice = sanitizeInvoice(invoice);
    setState((current) => ({
      ...current,
      invoices: [nextInvoice, ...current.invoices.filter((item) => item.id !== nextInvoice.id)],
    }));
    return nextInvoice;
  }, []);

  const updateInvoice = useCallback<ControlRoomStoreContextValue["updateInvoice"]>(
    (invoiceId, updater) => {
      setState((current) => ({
        ...current,
        invoices: current.invoices.map((invoice) =>
          invoice.id === invoiceId ? sanitizeInvoice(resolveUpdater(invoice, updater)) : invoice
        ),
      }));
    },
    []
  );

  const deleteInvoice = useCallback<ControlRoomStoreContextValue["deleteInvoice"]>(
    (invoiceId) => {
      setState((current) => ({
        ...current,
        invoices: current.invoices.filter((invoice) => invoice.id !== invoiceId),
      }));
    },
    []
  );

  const addPayment = useCallback<ControlRoomStoreContextValue["addPayment"]>((payment) => {
    const nextPayment = {
      ...payment,
      notes: payment.notes ? sanitizeText(payment.notes) : payment.notes,
    };
    setState((current) => ({
      ...current,
      payments: [nextPayment, ...current.payments.filter((item) => item.id !== nextPayment.id)],
    }));
    return nextPayment;
  }, []);

  const updatePayment = useCallback<ControlRoomStoreContextValue["updatePayment"]>(
    (paymentId, updater) => {
      setState((current) => ({
        ...current,
        payments: current.payments.map((payment) => {
          if (payment.id !== paymentId) {
            return payment;
          }

          const nextPayment = resolveUpdater(payment, updater);
          return {
            ...nextPayment,
            notes: nextPayment.notes ? sanitizeText(nextPayment.notes) : nextPayment.notes,
          };
        }),
      }));
    },
    []
  );

    const deletePayment = useCallback<ControlRoomStoreContextValue["deletePayment"]>(
      (paymentId) => {
        setState((current) => ({
          ...current,
          payments: current.payments.filter((payment) => payment.id !== paymentId),
        }));
      },
      []
    );

    const addTicket = useCallback<ControlRoomStoreContextValue["addTicket"]>((ticket) => {
      const sanitizedTicket = {
        ...ticket,
        subject: sanitizeText(ticket.subject),
        description: sanitizeText(ticket.description),
        module: sanitizeText(ticket.module),
      };

      setState((current) => ({
        ...current,
        tickets: [sanitizedTicket, ...current.tickets],
      }));

      return sanitizedTicket;
    }, []);

    const updateTicket = useCallback<ControlRoomStoreContextValue["updateTicket"]>(
      (ticketId, updater) => {
        setState((current) => ({
          ...current,
          tickets: current.tickets.map((ticket) =>
            ticket.id === ticketId ? resolveUpdater(ticket, updater) : ticket
          ),
        }));
      },
      []
    );

    const deleteTicket = useCallback<ControlRoomStoreContextValue["deleteTicket"]>(
      (ticketId) => {
        setState((current) => ({
          ...current,
          tickets: current.tickets.filter((ticket) => ticket.id !== ticketId),
        }));
      },
      []
    );

    const addRole = useCallback<ControlRoomStoreContextValue["addRole"]>((role) => {
      setState((current) => ({
        ...current,
        roles: [role, ...current.roles],
      }));

      return role;
    }, []);

    const updateRole = useCallback<ControlRoomStoreContextValue["updateRole"]>(
      (roleId, updater) => {
        setState((current) => ({
          ...current,
          roles: current.roles.map((role) =>
            role.id === roleId ? resolveUpdater(role, updater) : role
          ),
        }));
      },
      []
    );

    const deleteRole = useCallback<ControlRoomStoreContextValue["deleteRole"]>(
      (roleId) => {
        setState((current) => ({
          ...current,
          roles: current.roles.filter((role) => role.id !== roleId),
        }));
      },
      []
    );

    const addModule = useCallback<ControlRoomStoreContextValue["addModule"]>((module) => {
      setState((current) => ({
      ...current,
      modules: [module, ...current.modules.filter((item) => item.id !== module.id)],
    }));
    return module;
  }, []);

  const updateModule = useCallback<ControlRoomStoreContextValue["updateModule"]>(
    (moduleId, updater) => {
      setState((current) => ({
        ...current,
        modules: current.modules.map((module) =>
          module.id === moduleId ? resolveUpdater(module, updater) : module
        ),
      }));
    },
    []
  );

  const addPlan = useCallback<ControlRoomStoreContextValue["addPlan"]>((plan) => {
    setState((current) => ({
      ...current,
      plans: [plan, ...current.plans.filter((item) => item.id !== plan.id)],
    }));
    return plan;
  }, []);

  const updatePlan = useCallback<ControlRoomStoreContextValue["updatePlan"]>(
    (planId, updater) => {
      setState((current) => ({
        ...current,
        plans: current.plans.map((plan) =>
          plan.id === planId
            ? {
                ...resolveUpdater(plan, updater),
                updatedAt: new Date().toISOString(),
              }
            : plan
        ),
      }));
    },
    []
  );

  const deletePlan = useCallback<ControlRoomStoreContextValue["deletePlan"]>(
    (planId) => {
      setState((current) => ({
        ...current,
        plans: current.plans.filter((plan) => plan.id !== planId),
      }));
    },
    []
  );

  const addLead = useCallback<ControlRoomStoreContextValue["addLead"]>((lead) => {
    setState((current) => ({
      ...current,
      leads: [lead, ...current.leads.filter((item) => item.id !== lead.id)],
    }));
    return lead;
  }, []);

  const updateLead = useCallback<ControlRoomStoreContextValue["updateLead"]>(
    (leadId, updater) => {
      setState((current) => ({
        ...current,
        leads: current.leads.map((lead) =>
          lead.id === leadId ? resolveUpdater(lead, updater) : lead
        ),
      }));
    },
    []
  );

  const deleteLead = useCallback<ControlRoomStoreContextValue["deleteLead"]>(
    (leadId) => {
      setState((current) => ({
        ...current,
        leads: current.leads.filter((lead) => lead.id !== leadId),
      }));
    },
    []
  );

  const addDeal = useCallback<ControlRoomStoreContextValue["addDeal"]>((deal) => {
    setState((current) => ({
      ...current,
      deals: [deal, ...current.deals.filter((item) => item.id !== deal.id)],
      dealActivities: {
        ...current.dealActivities,
        [deal.id]: current.dealActivities[deal.id] ?? buildInitialDealActivities(deal),
      },
      dealNotes: {
        ...current.dealNotes,
        [deal.id]: current.dealNotes[deal.id] ?? buildInitialDealNotes(deal),
      },
    }));

    return deal;
  }, []);

  const replaceDeals = useCallback<ControlRoomStoreContextValue["replaceDeals"]>((deals) => {
    setState((current) => ({
      ...current,
      deals,
    }));
  }, []);

  const createDealFromLeadRecord = useCallback<
    ControlRoomStoreContextValue["createDealFromLeadRecord"]
  >(
    (leadId) => {
      const lead = state.leads.find((item) => item.id === leadId);
      if (!lead) {
        return null;
      }

      const existingDeal = state.deals.find((item) => item.leadId === leadId);
      if (existingDeal) {
        return existingDeal;
      }

      const nextDeal = createDealFromLead(lead);
      setState((current) => ({
        ...current,
        deals: [nextDeal, ...current.deals],
        leads: current.leads.map((item) =>
          item.id === leadId
            ? {
                ...item,
                stage: item.stage === "NEW" ? "CONTACTED" : item.stage,
              }
            : item
        ),
        dealActivities: {
          ...current.dealActivities,
          [nextDeal.id]: buildInitialDealActivities(nextDeal),
        },
        dealNotes: {
          ...current.dealNotes,
          [nextDeal.id]: buildInitialDealNotes(nextDeal),
        },
      }));
      return nextDeal;
    },
    [state.deals, state.leads]
  );

  const createProposalFromLeadRecord = useCallback<
    ControlRoomStoreContextValue["createProposalFromLeadRecord"]
  >(
    (leadId) => {
      const lead = state.leads.find((item) => item.id === leadId);
      if (!lead) {
        return null;
      }

      const existingProposal = state.proposals.find((item) => item.dealId === leadId);
      if (existingProposal) {
        return existingProposal;
      }

      const nextProposal = createProposalFromLead(lead);
      setState((current) => ({
        ...current,
        proposals: [nextProposal, ...current.proposals],
        leads: current.leads.map((item) =>
          item.id === leadId
            ? {
                ...item,
                stage: "PROPOSAL_SENT",
              }
            : item
        ),
        proposalNotes: {
          ...current.proposalNotes,
          [nextProposal.id]: [],
        },
      }));
      return nextProposal;
    },
    [state.leads, state.proposals]
  );

  const convertLeadToCustomer = useCallback<
    ControlRoomStoreContextValue["convertLeadToCustomer"]
  >(
    (leadId, input) => {
      const lead = state.leads.find((item) => item.id === leadId);
      if (!lead) {
        return null;
      }

      const existingCompany = state.companies.find((item) => item.companyName === lead.companyName);
      const company = existingCompany ?? buildCompanyFromLead(lead, input.plan);
      const subscription = buildBillingSubscription(company, state.plans, {
        planName: input.plan,
        billingCycle: input.billingCycle === "Yearly" ? "YEARLY" : "MONTHLY",
        status: input.trialDays && Number(input.trialDays) > 0 ? "TRIAL" : "ACTIVE",
        paymentMethod: input.paymentMethod,
        modules: lead.interestedModules,
      });

      setState((current) => ({
        ...current,
        companies: existingCompany ? current.companies : [company, ...current.companies],
        leads: current.leads.map((item) =>
          item.id === leadId
            ? {
                ...item,
                stage: "CLOSED_WON",
                status: "ARCHIVED",
              }
            : item
        ),
        subscriptions: [subscription, ...current.subscriptions],
        companyWorkspaceSubscriptions: {
          ...current.companyWorkspaceSubscriptions,
          [company.id]:
            current.companyWorkspaceSubscriptions[company.id] ??
            sanitizeSubscription(buildCompanySubscription(company)),
        },
        companyWorkspaceUsers: {
          ...current.companyWorkspaceUsers,
          [company.id]:
            current.companyWorkspaceUsers[company.id] ?? buildCompanyWorkspaceUsers(company),
        },
        companyAuditLogs: {
          ...current.companyAuditLogs,
          [company.id]:
            current.companyAuditLogs[company.id] ??
            buildCompanyAuditEntries(
              company,
              buildCompanyWorkspaceUsers(company),
              sanitizeSubscription(buildCompanySubscription(company))
            ),
        },
        tenantOnboardingWorkspaces: [
          buildTenantOnboardingWorkspace(company, subscription.plan),
          ...current.tenantOnboardingWorkspaces.filter((workspace) => workspace.companyId !== company.id),
        ],
        implementationProjects: [
          buildImplementationProject(company),
          ...current.implementationProjects.filter((project) => project.companyId !== company.id),
        ],
        customerHealthAccounts: [
          buildCustomerHealthAccount(company),
          ...current.customerHealthAccounts.filter((account) => account.companyId !== company.id),
        ],
        notificationQueue: [
          buildNotificationQueueItem(
            `${company.companyName} converted from CRM lead`,
            "Sales Operations",
            "IN_APP"
          ),
          ...current.notificationQueue,
        ],
      }));

      return { company, subscription };
    },
    [state.companies, state.leads, state.plans]
  );

  const updateDeal = useCallback<ControlRoomStoreContextValue["updateDeal"]>(
    (dealId, updater) => {
      setState((current) => ({
        ...current,
        deals: current.deals.map((deal) =>
          deal.id === dealId ? resolveUpdater(deal, updater) : deal
        ),
      }));
    },
    []
  );

  const deleteDeal = useCallback<ControlRoomStoreContextValue["deleteDeal"]>(
    (dealId) => {
      setState((current) => ({
        ...current,
        deals: current.deals.filter((deal) => deal.id !== dealId),
        dealActivities: Object.fromEntries(
          Object.entries(current.dealActivities).filter(([key]) => key !== dealId)
        ),
        dealNotes: Object.fromEntries(
          Object.entries(current.dealNotes).filter(([key]) => key !== dealId)
        ),
      }));
    },
    []
  );

  const addDealActivity = useCallback<ControlRoomStoreContextValue["addDealActivity"]>(
    (dealId, input) => {
      const deal = state.deals.find((item) => item.id === dealId);
      if (!deal) {
        return null;
      }

      const activity: DealActivityRecord = {
        id: createId("activity"),
        dealId,
        type: input.type,
        title: input.title,
        description: input.description,
        dueDate: input.dueDate,
        createdAt: new Date().toISOString(),
        owner: input.owner ?? deal.owner,
        status: input.status ?? "scheduled",
      };

      setState((current) => ({
        ...current,
        dealActivities: {
          ...current.dealActivities,
          [dealId]: [activity, ...(current.dealActivities[dealId] ?? [])],
        },
      }));

      return activity;
    },
    [state.deals]
  );

  const addDealNote = useCallback<ControlRoomStoreContextValue["addDealNote"]>(
    (dealId, note, author = "Control Room") => {
      const deal = state.deals.find((item) => item.id === dealId);
      if (!deal) {
        return null;
      }

      const nextNote: DealNoteRecord = {
        id: createId("deal-note"),
        dealId,
        content: note,
        author,
        createdAt: new Date().toISOString(),
      };

      setState((current) => ({
        ...current,
        dealNotes: {
          ...current.dealNotes,
          [dealId]: [nextNote, ...(current.dealNotes[dealId] ?? [])],
        },
      }));

      return nextNote;
    },
    [state.deals]
  );

  const markDealWon = useCallback<ControlRoomStoreContextValue["markDealWon"]>(
    (dealId) => {
      const deal = state.deals.find((item) => item.id === dealId);
      if (!deal) {
        return null;
      }

      const existingCompany = state.companies.find((item) => item.companyName === deal.companyName);
      const company =
        existingCompany ??
        ({
          id: createId("comp"),
          companyName: deal.companyName,
          workspace: formatWorkspace(deal.companyName),
          industry: "Technology",
          country: "United States",
          companySize: "100-500",
          contactName: deal.contactPerson,
          contactEmail: `${formatWorkspace(deal.contactPerson)}@${formatWorkspace(deal.companyName)}.com`,
          contactPhone: "Pending",
          plan: deal.value >= 50000 ? "Growth" : "Starter",
          activeModules: deal.modulesInterested.length > 0 ? deal.modulesInterested : ["Core HR"],
          usersCount: 1,
          subscriptionStatus: "ACTIVE" as CompanySubscriptionStatus,
          renewalDate: daysFromToday(365),
          createdAt: new Date().toISOString(),
          healthScore: 80,
        } satisfies Company);

      const subscription =
        existingCompany
          ? null
          : buildBillingSubscription(company, state.plans, {
              planName: company.plan,
              billingCycle: "YEARLY",
              status: "ACTIVE",
              modules: company.activeModules,
            });

      setState((current) => ({
        ...current,
        deals: current.deals.map((item) =>
          item.id === dealId
            ? { ...item, stage: "CLOSED_WON", probability: 100, status: "ACTIVE" }
            : item
        ),
        companies: existingCompany ? current.companies : [company, ...current.companies],
        subscriptions: subscription ? [subscription, ...current.subscriptions] : current.subscriptions,
        companyWorkspaceSubscriptions: subscription
          ? {
              ...current.companyWorkspaceSubscriptions,
              [company.id]:
                current.companyWorkspaceSubscriptions[company.id] ??
                sanitizeSubscription(buildCompanySubscription(company)),
            }
          : current.companyWorkspaceSubscriptions,
        companyWorkspaceUsers: subscription
          ? {
              ...current.companyWorkspaceUsers,
              [company.id]:
                current.companyWorkspaceUsers[company.id] ?? buildCompanyWorkspaceUsers(company),
            }
          : current.companyWorkspaceUsers,
        companyAuditLogs: subscription
          ? {
              ...current.companyAuditLogs,
              [company.id]:
                current.companyAuditLogs[company.id] ??
                buildCompanyAuditEntries(
                  company,
                  buildCompanyWorkspaceUsers(company),
                  sanitizeSubscription(buildCompanySubscription(company))
                ),
            }
          : current.companyAuditLogs,
        tenantOnboardingWorkspaces: subscription
          ? [buildTenantOnboardingWorkspace(company, subscription.plan), ...current.tenantOnboardingWorkspaces]
          : current.tenantOnboardingWorkspaces,
        implementationProjects: subscription
          ? [buildImplementationProject(company), ...current.implementationProjects]
          : current.implementationProjects,
        customerHealthAccounts: subscription
          ? [buildCustomerHealthAccount(company), ...current.customerHealthAccounts]
          : current.customerHealthAccounts,
        notificationQueue: [
          buildNotificationQueueItem(
            `${deal.companyName} moved to customer onboarding`,
            "Customer Success",
            "IN_APP"
          ),
          ...current.notificationQueue,
        ],
      }));

      return { deal: { ...deal, stage: "CLOSED_WON", probability: 100 }, company, subscription };
    },
    [state.companies, state.deals, state.plans]
  );

  const updateProposal = useCallback<ControlRoomStoreContextValue["updateProposal"]>(
    (proposalId, updater) => {
      setState((current) => ({
        ...current,
        proposals: current.proposals.map((proposal) =>
          proposal.id === proposalId ? resolveUpdater(proposal, updater) : proposal
        ),
      }));
    },
    []
  );

  const addProposal = useCallback<ControlRoomStoreContextValue["addProposal"]>((proposal) => {
    setState((current) => ({
      ...current,
      proposals: [proposal, ...current.proposals.filter((item) => item.id !== proposal.id)],
    }));
    return proposal;
  }, []);

  const deleteProposal = useCallback<ControlRoomStoreContextValue["deleteProposal"]>(
    (proposalId) => {
      setState((current) => ({
        ...current,
        proposals: current.proposals.filter((proposal) => proposal.id !== proposalId),
        proposalNotes: Object.fromEntries(
          Object.entries(current.proposalNotes).filter(([key]) => key !== proposalId)
        ),
      }));
    },
    []
  );

  const addProposalNote = useCallback<ControlRoomStoreContextValue["addProposalNote"]>(
    (proposalId, note) => {
      setState((current) => ({
        ...current,
        proposalNotes: {
          ...current.proposalNotes,
          [proposalId]: [...(current.proposalNotes[proposalId] ?? []), note],
        },
      }));
    },
    []
  );

  const convertProposalToSubscription = useCallback<
    ControlRoomStoreContextValue["convertProposalToSubscription"]
  >(
    (proposalId, input) => {
      const proposal = state.proposals.find((item) => item.id === proposalId);
      if (!proposal) {
        return null;
      }

      const existingCompany = state.companies.find((item) => item.companyName === proposal.companyName);
      const company =
        existingCompany ??
        ({
          id: createId("comp"),
          companyName: proposal.companyName,
          workspace: formatWorkspace(input.workspace || proposal.companyName),
          industry: "Technology",
          country: "United States",
          companySize: proposal.usersCount >= 200 ? "500-1000" : "100-500",
          contactName: proposal.createdBy,
          contactEmail: `${formatWorkspace(proposal.createdBy)}@${formatWorkspace(proposal.companyName)}.com`,
          contactPhone: "Pending",
          plan: normalizePlanName(input.plan),
          activeModules: proposal.modules,
          usersCount: 1,
          subscriptionStatus: input.activationStatus,
          renewalDate: input.activationStatus === "TRIAL" ? daysFromToday(14) : daysFromToday(365),
          createdAt: new Date().toISOString(),
          healthScore: 78,
        } satisfies Company);

      const subscription = buildBillingSubscription(company, state.plans, {
        planName: input.plan,
        billingCycle: proposal.billingCycle,
        status: input.activationStatus,
        modules: proposal.modules,
        usersCount: Math.max(1, proposal.usersCount),
      });

      setState((current) => ({
        ...current,
        proposals: current.proposals.map((item) =>
          item.id === proposalId ? { ...item, status: "APPROVED" } : item
        ),
        companies: current.companies.some((item) => item.companyName === company.companyName)
          ? current.companies
          : [company, ...current.companies],
        subscriptions: [subscription, ...current.subscriptions],
        companyWorkspaceSubscriptions: {
          ...current.companyWorkspaceSubscriptions,
          [company.id]:
            current.companyWorkspaceSubscriptions[company.id] ??
            sanitizeSubscription(buildCompanySubscription(company)),
        },
        companyWorkspaceUsers: {
          ...current.companyWorkspaceUsers,
          [company.id]:
            current.companyWorkspaceUsers[company.id] ?? buildCompanyWorkspaceUsers(company),
        },
        companyAuditLogs: {
          ...current.companyAuditLogs,
          [company.id]:
            current.companyAuditLogs[company.id] ??
            buildCompanyAuditEntries(
              company,
              buildCompanyWorkspaceUsers(company),
              sanitizeSubscription(buildCompanySubscription(company))
            ),
        },
        tenantOnboardingWorkspaces: [
          buildTenantOnboardingWorkspace(company, subscription.plan),
          ...current.tenantOnboardingWorkspaces.filter((item) => item.companyId !== company.id),
        ],
        implementationProjects: [
          buildImplementationProject(company),
          ...current.implementationProjects.filter((item) => item.companyId !== company.id),
        ],
        customerHealthAccounts: [
          buildCustomerHealthAccount(company),
          ...current.customerHealthAccounts.filter((item) => item.companyId !== company.id),
        ],
        notificationQueue: [
          buildNotificationQueueItem(
            `${proposal.companyName} subscription created from proposal`,
            "Billing Operations",
            "IN_APP"
          ),
          ...current.notificationQueue,
        ],
      }));

      return { proposal: { ...proposal, status: "APPROVED" }, company, subscription };
    },
    [state.companies, state.plans, state.proposals]
  );

  const addAnalyticsReport = useCallback<ControlRoomStoreContextValue["addAnalyticsReport"]>(
    (report) => {
      setState((current) => ({
        ...current,
        analyticsReports: [report, ...current.analyticsReports],
      }));
      return report;
    },
    []
  );

  const updateAnalyticsReport = useCallback<
    ControlRoomStoreContextValue["updateAnalyticsReport"]
  >((reportId, updater) => {
    setState((current) => ({
      ...current,
      analyticsReports: current.analyticsReports.map((report) =>
        report.id === reportId ? resolveUpdater(report, updater) : report
      ),
    }));
  }, []);

  const addTenantOnboardingWorkspace = useCallback<
    ControlRoomStoreContextValue["addTenantOnboardingWorkspace"]
  >((workspace) => {
    setState((current) => ({
      ...current,
      tenantOnboardingWorkspaces: [
        workspace,
        ...current.tenantOnboardingWorkspaces.filter((item) => item.id !== workspace.id),
      ],
    }));
    return workspace;
  }, []);

  const updateTenantOnboardingWorkspace = useCallback<
    ControlRoomStoreContextValue["updateTenantOnboardingWorkspace"]
  >((workspaceId, updater) => {
    setState((current) => ({
      ...current,
      tenantOnboardingWorkspaces: current.tenantOnboardingWorkspaces.map((workspace) =>
        workspace.id === workspaceId ? resolveUpdater(workspace, updater) : workspace
      ),
    }));
  }, []);

  const addImplementationProject = useCallback<
    ControlRoomStoreContextValue["addImplementationProject"]
  >((project) => {
    setState((current) => ({
      ...current,
      implementationProjects: [
        project,
        ...current.implementationProjects.filter((item) => item.id !== project.id),
      ],
    }));
    return project;
  }, []);

  const updateImplementationProject = useCallback<
    ControlRoomStoreContextValue["updateImplementationProject"]
  >((projectId, updater) => {
    setState((current) => ({
      ...current,
      implementationProjects: current.implementationProjects.map((project) =>
        project.id === projectId ? resolveUpdater(project, updater) : project
      ),
    }));
  }, []);

  const updateCustomerHealthAccount = useCallback<
    ControlRoomStoreContextValue["updateCustomerHealthAccount"]
  >((accountId, updater) => {
    setState((current) => ({
      ...current,
      customerHealthAccounts: current.customerHealthAccounts.map((account) =>
        account.id === accountId ? resolveUpdater(account, updater) : account
      ),
    }));
  }, []);

  const updateComplianceException = useCallback<
    ControlRoomStoreContextValue["updateComplianceException"]
  >((exceptionId, updater) => {
    setState((current) => ({
      ...current,
      complianceExceptions: current.complianceExceptions.map((exception) =>
        exception.id === exceptionId ? resolveUpdater(exception, updater) : exception
      ),
    }));
  }, []);

  const addNotificationTemplate = useCallback<
    ControlRoomStoreContextValue["addNotificationTemplate"]
  >((template) => {
    setState((current) => ({
      ...current,
      notificationTemplates: [template, ...current.notificationTemplates],
    }));
    return template;
  }, []);

  const updateNotificationTemplate = useCallback<
    ControlRoomStoreContextValue["updateNotificationTemplate"]
  >((templateId, updater) => {
    setState((current) => ({
      ...current,
      notificationTemplates: current.notificationTemplates.map((template) =>
        template.id === templateId ? resolveUpdater(template, updater) : template
      ),
    }));
  }, []);

  const addNotificationQueueItem = useCallback<
    ControlRoomStoreContextValue["addNotificationQueueItem"]
  >((item) => {
    setState((current) => ({
      ...current,
      notificationQueue: [item, ...current.notificationQueue],
    }));
    return item;
  }, []);

  const updateNotificationQueueItem = useCallback<
    ControlRoomStoreContextValue["updateNotificationQueueItem"]
  >((itemId, updater) => {
    setState((current) => ({
      ...current,
      notificationQueue: current.notificationQueue.map((item) =>
        item.id === itemId ? resolveUpdater(item, updater) : item
      ),
    }));
  }, []);

  const updateChannelRule = useCallback<ControlRoomStoreContextValue["updateChannelRule"]>(
    (ruleId, updater) => {
      setState((current) => ({
        ...current,
        channelRules: current.channelRules.map((rule) =>
          rule.id === ruleId ? resolveUpdater(rule, updater) : rule
        ),
      }));
    },
    []
  );

  const addIncidentRecord = useCallback<ControlRoomStoreContextValue["addIncidentRecord"]>(
    (incident) => {
      setState((current) => ({
        ...current,
        incidentRecords: [incident, ...current.incidentRecords],
      }));
      return incident;
    },
    []
  );

  const updateIncidentRecord = useCallback<
    ControlRoomStoreContextValue["updateIncidentRecord"]
  >((incidentId, updater) => {
    setState((current) => ({
      ...current,
      incidentRecords: current.incidentRecords.map((incident) =>
        incident.id === incidentId ? resolveUpdater(incident, updater) : incident
      ),
    }));
  }, []);

  const value = useMemo<ControlRoomStoreContextValue>(
    () => ({
      hydrated,
      state,
      entityIndex,
      createQuickCompany,
      createQuickPlan,
      addCompany,
      updateCompany,
      deleteCompany,
      replaceCompanyWorkspaceSubscription,
      updateCompanyWorkspaceUsers,
      appendCompanyAuditLog,
      addSubscription,
      updateSubscription,
      deleteSubscription,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        addPayment,
        updatePayment,
        deletePayment,
        addTicket,
        updateTicket,
        deleteTicket,
        addRole,
        updateRole,
        deleteRole,
        addModule,
        updateModule,
        addPlan,
      updatePlan,
      deletePlan,
      addLead,
      updateLead,
      deleteLead,
      addDeal,
      replaceDeals,
      createDealFromLeadRecord,
      createProposalFromLeadRecord,
      convertLeadToCustomer,
      updateDeal,
      deleteDeal,
      addDealActivity,
      addDealNote,
      markDealWon,
      updateProposal,
      addProposal,
      deleteProposal,
      addProposalNote,
      convertProposalToSubscription,
      addAnalyticsReport,
      updateAnalyticsReport,
      addTenantOnboardingWorkspace,
      updateTenantOnboardingWorkspace,
      addImplementationProject,
      updateImplementationProject,
      updateCustomerHealthAccount,
      updateComplianceException,
      addNotificationTemplate,
      updateNotificationTemplate,
      addNotificationQueueItem,
      updateNotificationQueueItem,
      updateChannelRule,
      addIncidentRecord,
      updateIncidentRecord,
    }),
    [
      hydrated,
      state,
      entityIndex,
      createQuickCompany,
      createQuickPlan,
      addCompany,
      updateCompany,
      deleteCompany,
      replaceCompanyWorkspaceSubscription,
      updateCompanyWorkspaceUsers,
      appendCompanyAuditLog,
      addSubscription,
      updateSubscription,
      deleteSubscription,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        addPayment,
        updatePayment,
        deletePayment,
        addTicket,
        updateTicket,
        deleteTicket,
        addRole,
        updateRole,
        deleteRole,
        addModule,
        updateModule,
        addPlan,
      updatePlan,
      deletePlan,
      addLead,
      updateLead,
      deleteLead,
      addDeal,
      replaceDeals,
      createDealFromLeadRecord,
      createProposalFromLeadRecord,
      convertLeadToCustomer,
      updateDeal,
      deleteDeal,
      addDealActivity,
      addDealNote,
      markDealWon,
      updateProposal,
      addProposal,
      deleteProposal,
      addProposalNote,
      convertProposalToSubscription,
      addAnalyticsReport,
      updateAnalyticsReport,
      addTenantOnboardingWorkspace,
      updateTenantOnboardingWorkspace,
      addImplementationProject,
      updateImplementationProject,
      updateCustomerHealthAccount,
      updateComplianceException,
      addNotificationTemplate,
      updateNotificationTemplate,
      addNotificationQueueItem,
      updateNotificationQueueItem,
      updateChannelRule,
      addIncidentRecord,
      updateIncidentRecord,
    ]
  );

  return (
    <ControlRoomStoreContext.Provider value={value}>
      {children}
    </ControlRoomStoreContext.Provider>
  );
}

export function useControlRoomStore() {
  const context = useContext(ControlRoomStoreContext);
  if (!context) {
    throw new Error("useControlRoomStore must be used within ControlRoomStoreProvider");
  }

  return context;
}

export function useControlRoomEntityLabel(pathname: string) {
  const { state } = useControlRoomStore();

  const company = state.companies.find((item) => pathname.endsWith(item.id));
  if (company) return company.companyName;

  const deal = state.deals.find((item) => pathname.endsWith(item.id));
  if (deal) return deal.dealName;

  const subscription = state.subscriptions.find((item) => pathname.endsWith(item.id));
  if (subscription) return subscription.companyName;

  const invoice = state.invoices.find((item) => pathname.endsWith(item.id));
  if (invoice) return invoice.invoiceNumber;

  const payment = state.payments.find((item) => pathname.endsWith(item.id));
  if (payment) return payment.paymentId;

  const module = state.modules.find((item) => pathname.endsWith(item.id));
  if (module) return module.name;

  const plan = state.plans.find((item) => pathname.endsWith(item.id));
  if (plan) return plan.name;

  const lead = state.leads.find((item) => pathname.endsWith(item.id));
  if (lead) return lead.companyName;

  const proposal = state.proposals.find((item) => pathname.endsWith(item.id));
  if (proposal) return proposal.proposalNumber;

    const ticket = state.tickets.find((item) => pathname.endsWith(item.id));
    if (ticket) return ticket.ticketNumber;

    const role = state.roles.find((item) => pathname.endsWith(item.id));
    if (role) return role.name;

    return undefined;
  }
