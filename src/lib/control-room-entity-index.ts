import { mockCompanies } from "@/lib/mock/companies-data";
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

export const CONTROL_ROOM_ENTITY_COOKIE = "saasa-cr-entities";

export type ControlRoomEntityKind =
  | "companies"
  | "deals"
  | "subscriptions"
  | "invoices"
  | "payments"
  | "modules"
  | "plans"
  | "leads"
  | "proposals"
  | "tickets"
  | "roles";

export interface ControlRoomEntityIndex {
  companies: string[];
  deals: string[];
  subscriptions: string[];
  invoices: string[];
  payments: string[];
  modules: string[];
  plans: string[];
  leads: string[];
  proposals: string[];
  tickets: string[];
  roles: string[];
}

export function getDefaultControlRoomEntityIndex(): ControlRoomEntityIndex {
  return {
    companies: mockCompanies.map((item) => item.id),
    deals: dealsData.map((item) => item.id),
    subscriptions: subscriptionsData.map((item) => item.id),
    invoices: mockInvoices.map((item) => item.id),
    payments: mockPayments.map((item) => item.id),
    modules: modulesData.map((item) => item.id),
    plans: mockPlans.map((item) => item.id),
    leads: mockLeads.map((item) => item.id),
    proposals: proposalsData.map((item) => item.id),
    tickets: ticketsData.map((item) => item.id),
    roles: rolesData.map((item) => item.id),
  };
}

export function serializeControlRoomEntityIndex(index: ControlRoomEntityIndex) {
  return encodeURIComponent(JSON.stringify(index));
}

export function parseControlRoomEntityIndex(
  rawValue: string | undefined
): ControlRoomEntityIndex | null {
  if (!rawValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(decodeURIComponent(rawValue)) as Partial<ControlRoomEntityIndex>;
    const defaults = getDefaultControlRoomEntityIndex();

    return {
      companies: parsed.companies ?? defaults.companies,
      deals: parsed.deals ?? defaults.deals,
      subscriptions: parsed.subscriptions ?? defaults.subscriptions,
      invoices: parsed.invoices ?? defaults.invoices,
      payments: parsed.payments ?? defaults.payments,
      modules: parsed.modules ?? defaults.modules,
      plans: parsed.plans ?? defaults.plans,
      leads: parsed.leads ?? defaults.leads,
      proposals: parsed.proposals ?? defaults.proposals,
      tickets: parsed.tickets ?? defaults.tickets,
      roles: parsed.roles ?? defaults.roles,
    };
  } catch {
    return null;
  }
}
