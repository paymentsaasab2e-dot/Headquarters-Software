import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BellRing,
  BrainCircuit,
  Box,
  Building2,
  ClipboardList,
  CreditCard,
  FileText,
  Handshake,
  HeartPulse,
  Headset,
  History,
  LayoutDashboard,
  Layers,
  PlugZap,
  Rocket,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Siren,
  UserCog,
  UserSquare,
  Wallet,
} from "lucide-react";

export interface ControlRoomNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
  group: string;
  keywords?: string[];
}

export interface ControlRoomNavGroup {
  title: string;
  items: ControlRoomNavItem[];
}

export const CONTROL_ROOM_NAV_GROUPS: ControlRoomNavGroup[] = [
  {
    title: "",
    items: [
      {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "Platform-wide metrics, renewals, and operating signals.",
        group: "Overview",
        keywords: ["home", "overview", "summary"],
      },
    ],
  },
  {
    title: "CRM",
    items: [
      {
        title: "Leads",
        href: "/crm/leads",
        icon: UserSquare,
        description: "Capture, qualify, and convert new platform opportunities.",
        group: "CRM",
        keywords: ["pipeline", "sales", "prospects"],
      },
      {
        title: "Deals",
        href: "/crm/deals",
        icon: Handshake,
        description: "Track commercial conversations and stage movement.",
        group: "CRM",
        keywords: ["pipeline", "sales", "opportunities"],
      },
      {
        title: "Proposals",
        href: "/crm/proposals",
        icon: FileText,
        description: "Prepare, send, and convert platform proposals.",
        group: "CRM",
        keywords: ["quotes", "pricing", "commercials"],
      },
    ],
  },
  {
    title: "Companies",
    items: [
      {
        title: "All Companies",
        href: "/companies",
        icon: Building2,
        description: "Manage tenant workspaces, ownership, modules, and usage.",
        group: "Companies",
        keywords: ["tenants", "workspaces", "customers"],
      },
    ],
  },
  {
    title: "Billing & Subscriptions",
    items: [
      {
        title: "Subscriptions",
        href: "/billing/subscriptions",
        icon: CreditCard,
        description: "Track subscription health, trials, renewals, and plan changes.",
        group: "Billing",
        keywords: ["mrr", "arr", "renewals", "trial"],
      },
      {
        title: "Invoices",
        href: "/billing/invoices",
        icon: FileText,
        description: "Manage invoice generation, payment collection, and billing history.",
        group: "Billing",
        keywords: ["billing", "collections", "payments"],
      },
      {
        title: "Payments",
        href: "/billing/payments",
        icon: Wallet,
        description: "Review captured, refunded, failed, and pending transactions.",
        group: "Billing",
        keywords: ["transactions", "refunds", "receipts"],
      },
    ],
  },
  {
    title: "Platform",
    items: [
      {
        title: "Analytics",
        href: "/analytics",
        icon: Activity,
        description: "Open cross-tenant analytics, scheduled reports, and executive reporting signals.",
        group: "Platform Intelligence",
        keywords: ["reports", "dashboards", "kpis", "insights"],
      },
      {
        title: "Customer Health",
        href: "/customer-health",
        icon: HeartPulse,
        description: "Track adoption, renewal risk, support load, and payment posture by tenant.",
        group: "Platform Intelligence",
        keywords: ["retention", "renewals", "success", "adoption"],
      },
      {
        title: "AI Governance",
        href: "/ai-governance",
        icon: BrainCircuit,
        description: "Manage AI usage, capability posture, incident review, and guardrail oversight.",
        group: "Platform Intelligence",
        keywords: ["ai", "credits", "guardrails", "models"],
      },
      {
        title: "Compliance Board",
        href: "/compliance",
        icon: ShieldAlert,
        description: "Review payroll, billing, workflow, and security exceptions across tenants.",
        group: "Platform Intelligence",
        keywords: ["exceptions", "risk", "controls", "governance"],
      },
      {
        title: "Modules",
        href: "/platform/modules",
        icon: Box,
        description: "Control feature modules, entitlement status, and usage reach.",
        group: "Platform",
        keywords: ["features", "add-ons", "catalog"],
      },
      {
        title: "Plans",
        href: "/platform/plans",
        icon: Layers,
        description: "Define commercial plans, limits, add-ons, and comparisons.",
        group: "Platform",
        keywords: ["pricing", "tiers", "limits"],
      },
      {
        title: "Audit Logs",
        href: "/platform/audit-logs",
        icon: History,
        description: "Review immutable activity history across the control room.",
        group: "Platform",
        keywords: ["history", "compliance", "events"],
      },
      {
        title: "Settings",
        href: "/platform/settings",
        icon: Settings,
        description: "Configure global platform, branding, notifications, and security.",
        group: "Platform",
        keywords: ["preferences", "configuration"],
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        title: "Tenant Onboarding",
        href: "/tenant-onboarding",
        icon: Rocket,
        description: "Provision new workspaces, complete launch checklists, and approve go-live readiness.",
        group: "Operations",
        keywords: ["implementation", "launch", "workspace provisioning"],
      },
      {
        title: "Implementation Tracker",
        href: "/implementation-tracker",
        icon: ClipboardList,
        description: "Track delivery programs, rollout ownership, migration milestones, and rollout risk.",
        group: "Operations",
        keywords: ["delivery", "projects", "migration", "hypercare"],
      },
      {
        title: "Integrations Center",
        href: "/integrations",
        icon: PlugZap,
        description: "Monitor connector status, credential ownership, tenant coverage, and sync health.",
        group: "Operations",
        keywords: ["connectors", "credentials", "sync", "third-party"],
      },
      {
        title: "Notification Center",
        href: "/notification-center",
        icon: BellRing,
        description: "Manage outbound templates, channel rules, and queue-level delivery operations.",
        group: "Operations",
        keywords: ["alerts", "templates", "delivery", "messages"],
      },
      {
        title: "Incident Monitor",
        href: "/incident-monitor",
        icon: Siren,
        description: "Coordinate incident response, queue breaches, and SLA performance.",
        group: "Operations",
        keywords: ["sla", "incidents", "breaches", "response"],
      },
    ],
  },
  {
    title: "Support",
    items: [
      {
        title: "Tickets",
        href: "/support/tickets",
        icon: Headset,
        description: "Resolve incidents, handoffs, and tenant escalation flow.",
        group: "Support",
        keywords: ["tickets", "sla", "incidents"],
      },
    ],
  },
  {
    title: "Security",
    items: [
      {
        title: "Roles",
        href: "/security/roles",
        icon: UserCog,
        description: "Manage access boundaries, permissions, and role definitions.",
        group: "Security",
        keywords: ["rbac", "permissions", "access"],
      },
      {
        title: "Security Audit",
        href: "/security/audit",
        icon: ShieldCheck,
        description: "Review security-sensitive activity, exceptions, and exposure signals.",
        group: "Security",
        keywords: ["security", "review", "exceptions"],
      },
    ],
  },
];

export const CONTROL_ROOM_SEARCH_ITEMS = [
  ...CONTROL_ROOM_NAV_GROUPS.flatMap((group) => group.items),
  {
    title: "Security Settings",
    href: "/platform/settings?tab=security",
    icon: ShieldCheck,
    description: "Jump directly to platform security controls and session policies.",
    group: "Quick Links",
    keywords: ["hardening", "mfa", "session"],
  },
  {
    title: "API Keys",
    href: "/platform/settings?tab=api-keys",
    icon: Settings,
    description: "Review integrations, key rotation, and platform credentials.",
    group: "Quick Links",
    keywords: ["keys", "credentials", "integrations"],
  },
];

export const QUICK_HELP_LINKS = [
  {
    title: "Review open support workload",
    href: "/support/tickets?status=open",
    description: "Jump to unresolved support tickets that need platform attention.",
  },
  {
    title: "Audit billing risk",
    href: "/billing/subscriptions?status=past_due",
    description: "Inspect tenants with collection or renewal issues.",
  },
  {
    title: "Review customer risk",
    href: "/customer-health",
    description: "Open adoption, renewal, and support risk signals across the portfolio.",
  },
  {
    title: "Inspect incident response",
    href: "/incident-monitor",
    description: "Check active incidents, breached queues, and current SLA posture.",
  },
];
