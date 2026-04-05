"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Banknote,
  Building2,
  CreditCard,
  Headset,
  MoreHorizontal,
  PlusCircle,
  Ticket,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { SectionCard } from "@/components/shared/section-card";
import { dashboardData } from "@/lib/mock/dashboard-data";
import { QuickCreateCompanyModal } from "@/components/companies/quick-create-company-modal";
import { QuickCreatePlanModal } from "@/components/platform/plans/quick-create-plan-modal";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function DashboardPage() {
  const router = useRouter();
  const { state, createQuickCompany, createQuickPlan } = useControlRoomStore();
  const { revenueTrend, companyGrowth, recentActivity } = dashboardData;

  const [isQuickCompanyOpen, setQuickCompanyOpen] = useState(false);
  const [isQuickPlanOpen, setQuickPlanOpen] = useState(false);
  const [chartsReady, setChartsReady] = useState(false);
  const [revenueRange, setRevenueRange] = useState<"30d" | "3m" | "6m" | "12m">(
    "6m"
  );
  const [companyGrowthView, setCompanyGrowthView] = useState<
    "monthly" | "quarterly" | "yearly"
  >("monthly");

  useEffect(() => {
    setChartsReady(true);
  }, []);

  const recentLeads = useMemo(
    () =>
      [...state.leads]
        .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
        .slice(0, 5),
    [state.leads]
  );

  const upcomingRenewals = useMemo(
    () =>
      [...state.subscriptions]
        .sort((left, right) => new Date(left.renewalDate).getTime() - new Date(right.renewalDate).getTime())
        .slice(0, 5),
    [state.subscriptions]
  );

  const kpis = useMemo(() => {
    const monthlyRevenue = state.subscriptions
      .filter((subscription) => subscription.status === "ACTIVE" || subscription.status === "TRIAL")
      .reduce((sum, subscription) => sum + subscription.mrr, 0);

    return {
      totalCompanies: state.companies.length,
      activeSubscriptions: state.subscriptions.filter((subscription) => subscription.status === "ACTIVE").length,
      monthlyRevenue,
      trialAccounts: state.subscriptions.filter((subscription) => subscription.status === "TRIAL").length,
      openSupportTickets: state.tickets.filter((ticket) => ticket.status === "OPEN").length,
    };
  }, [state.companies, state.subscriptions, state.tickets]);

  const arr = kpis.monthlyRevenue * 12;

  const subscriptionHealth = useMemo(
    () => ({
      active: state.subscriptions.filter((subscription) => subscription.status === "ACTIVE").length,
      trial: state.subscriptions.filter((subscription) => subscription.status === "TRIAL").length,
      pastDue: state.subscriptions.filter((subscription) => subscription.status === "PAST_DUE").length,
      cancelled: state.subscriptions.filter((subscription) => subscription.status === "CANCELLED").length,
    }),
    [state.subscriptions]
  );

  const supportStatus = useMemo(
    () => ({
      open: state.tickets.filter((ticket) => ticket.status === "OPEN").length,
      inProgress: state.tickets.filter((ticket) => ticket.status === "IN_PROGRESS").length,
      waitingCustomer: state.tickets.filter((ticket) => ticket.status === "WAITING_CUSTOMER").length,
      resolved: state.tickets.filter((ticket) => ticket.status === "RESOLVED").length,
    }),
    [state.tickets]
  );

  const filteredRevenueTrend = (() => {
    switch (revenueRange) {
      case "30d":
        return revenueTrend.slice(-1);
      case "3m":
        return revenueTrend.slice(-3);
      case "6m":
        return revenueTrend.slice(-6);
      case "12m":
      default:
        return revenueTrend;
    }
  })();

  const monthlyCompanyGrowth = companyGrowth.map((item) => ({
    label: item.month,
    companies: item.companies,
  }));

  const quarterlyCompanyGrowth = [
    {
      label: "Q1",
      companies: monthlyCompanyGrowth
        .slice(0, 3)
        .reduce((acc, item) => acc + item.companies, 0),
    },
    {
      label: "Q2",
      companies: monthlyCompanyGrowth
        .slice(3, 6)
        .reduce((acc, item) => acc + item.companies, 0),
    },
  ];

  const yearlyCompanyGrowth = [
    {
      label: "Year",
      companies:
        monthlyCompanyGrowth[monthlyCompanyGrowth.length - 1]?.companies ??
        monthlyCompanyGrowth.reduce((acc, item) => acc + item.companies, 0),
    },
  ];

  const companyGrowthData =
    companyGrowthView === "monthly"
      ? monthlyCompanyGrowth
      : companyGrowthView === "quarterly"
        ? quarterlyCompanyGrowth
        : yearlyCompanyGrowth;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your SaaS platform metrics and recent activities."
        action={
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setQuickCompanyOpen(true)}>
              <PlusCircle className="mr-1.5 h-4 w-4" />
              Create Company
            </Button>
            <Button size="sm" variant="outline" onClick={() => setQuickPlanOpen(true)}>
              <PlusCircle className="mr-1.5 h-4 w-4" />
              Create Plan
            </Button>
            <Button size="sm" variant="outline" onClick={() => router.push("/analytics")}>
              View Reports
            </Button>
          </div>
        }
      />

      <SectionCard
        title="Platform Overview"
        description="Key metrics across your SAASA B2E platform."
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Companies"
            value={kpis.totalCompanies.toLocaleString()}
            icon={<Building2 className="h-4 w-4" />}
            trend={{ value: 12, isPositive: true }}
            description="vs last month"
            href="/companies"
          />
          <StatCard
            title="Active Subscriptions"
            value={kpis.activeSubscriptions.toLocaleString()}
            icon={<CreditCard className="h-4 w-4" />}
            trend={{ value: 4.5, isPositive: true }}
            description="vs last month"
            href="/billing/subscriptions"
          />
          <StatCard
            title="MRR"
            value={`$${(kpis.monthlyRevenue / 1000).toFixed(1)}k`}
            icon={<Banknote className="h-4 w-4" />}
            trend={{ value: 8.2, isPositive: true }}
            description="Monthly recurring revenue"
            href="/billing/invoices"
          />
          <StatCard
            title="ARR"
            value={`$${(arr / 1000).toFixed(1)}k`}
            icon={<Activity className="h-4 w-4" />}
            description="Annual recurring revenue"
            href="/billing/invoices"
          />
          <StatCard
            title="Trials"
            value={kpis.trialAccounts}
            icon={<Ticket className="h-4 w-4" />}
            href="/billing/subscriptions?status=trial"
          />
          <StatCard
            title="Open Tickets"
            value={kpis.openSupportTickets}
            icon={<Headset className="h-4 w-4" />}
            trend={{ value: 15, isPositive: false }}
            description="Needs attention"
            href="/support/tickets"
          />
        </div>
      </SectionCard>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <SectionCard
          title="Revenue Metrics"
          description="Trend of recurring revenue over the selected period."
          className="lg:col-span-4"
          action={
            <Select
              value={revenueRange}
              onValueChange={(value) =>
                setRevenueRange((value ?? "6m") as "30d" | "3m" | "6m" | "12m")
              }
            >
              <SelectTrigger className="h-8 w-28 text-xs">
                <SelectValue placeholder="Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="3m">3 months</SelectItem>
                <SelectItem value="6m">6 months</SelectItem>
                <SelectItem value="12m">12 months</SelectItem>
              </SelectContent>
            </Select>
          }
        >
          <div className="h-[300px] w-full">
            {chartsReady ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={300}>
              <AreaChart
                data={filteredRevenueTrend}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="month"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "var(--foreground)" }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--brand)"
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-lg border border-dashed border-border/70 bg-muted/30" />
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Company Growth"
          description="New companies added to the platform."
          className="lg:col-span-3"
          action={
            <ToggleGroup
              type="single"
              value={companyGrowthView}
              onValueChange={(value) => {
                if (!value) return;
                setCompanyGrowthView(value as "monthly" | "quarterly" | "yearly");
              }}
            >
              <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
              <ToggleGroupItem value="quarterly">Quarterly</ToggleGroupItem>
              <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
            </ToggleGroup>
          }
        >
          <div className="h-[300px] w-full">
            {chartsReady ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={300}>
              <BarChart
                data={companyGrowthData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--muted-foreground)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)" }}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="companies" fill="var(--brand)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-lg border border-dashed border-border/70 bg-muted/30" />
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SectionCard title="Recent Activity">
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.company}</p>
                </div>
                <div className="text-xs text-muted-foreground">{activity.time}</div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Upcoming Renewals">
          <div className="space-y-4">
            {upcomingRenewals.map((renewal) => (
              <div
                key={renewal.id}
                className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium">{renewal.companyName}</p>
                  <p className="text-xs text-muted-foreground">Due: {renewal.renewalDate}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium">${renewal.amount.toLocaleString()}</div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 p-0 data-[state=open]:bg-muted"
                      >
                        <span className="sr-only">Open renewal actions</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => router.push("/billing/subscriptions")}>
                        View Subscription Queue
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push("/customer-health")}>
                        Open Customer Health
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push("/billing/invoices")}>
                        Open Invoices
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Recent Leads" description="Latest leads across all workspaces.">
          <div className="space-y-3">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-start justify-between border-b pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium">{lead.leadName}</p>
                  <p className="text-xs text-muted-foreground">
                    {lead.companyName} | {lead.industry}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                    {lead.stage.replace("_", " ")}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 p-0 data-[state=open]:bg-muted"
                      >
                        <span className="sr-only">Open lead actions</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => router.push(`/crm/leads/${lead.id}`)}>
                        View Lead
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push("/crm/deals")}>
                        Open Deals Pipeline
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => router.push("/crm/proposals")}>
                        Open Proposals
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Subscription Health"
          description="Distribution of subscription statuses."
        >
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/billing/subscriptions?status=active")}
            >
              <div className="flex items-center justify-between">
                <span>Active</span>
                <span className="font-semibold text-emerald-600">
                  {subscriptionHealth.active}
                </span>
              </div>
            </div>
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/billing/subscriptions?status=trial")}
            >
              <div className="flex items-center justify-between">
                <span>Trial</span>
                <span className="font-semibold text-sky-600">
                  {subscriptionHealth.trial}
                </span>
              </div>
            </div>
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/billing/subscriptions?status=past_due")}
            >
              <div className="flex items-center justify-between">
                <span>Past due</span>
                <span className="font-semibold text-amber-600">
                  {subscriptionHealth.pastDue}
                </span>
              </div>
            </div>
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/billing/subscriptions?status=cancelled")}
            >
              <div className="flex items-center justify-between">
                <span>Cancelled</span>
                <span className="font-semibold text-muted-foreground">
                  {subscriptionHealth.cancelled}
                </span>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Support Status"
          description="Snapshot of support ticket workload."
        >
          <div className="space-y-2 text-sm">
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/support/tickets?status=open")}
            >
              <div className="flex items-center justify-between">
                <span>Open</span>
                <span className="flex items-center gap-1 font-semibold text-destructive">
                  <AlertTriangle className="h-3 w-3" />
                  {supportStatus.open}
                </span>
              </div>
            </div>
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/support/tickets?status=in_progress")}
            >
              <div className="flex items-center justify-between">
                <span>In progress</span>
                <span className="font-semibold text-amber-600">
                  {supportStatus.inProgress}
                </span>
              </div>
            </div>
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/support/tickets?status=waiting")}
            >
              <div className="flex items-center justify-between">
                <span>Waiting customer</span>
                <span className="font-semibold text-sky-600">
                  {supportStatus.waitingCustomer}
                </span>
              </div>
            </div>
            <div
              className="cursor-pointer rounded-md border px-3 py-2 hover:bg-muted/60"
              onClick={() => router.push("/support/tickets?status=resolved")}
            >
              <div className="flex items-center justify-between">
                <span>Resolved (last 30 days)</span>
                <span className="font-semibold text-emerald-600">
                  {supportStatus.resolved}
                </span>
              </div>
            </div>
          </div>
        </SectionCard>
      </div>

      <QuickCreateCompanyModal
        open={isQuickCompanyOpen}
        onOpenChange={setQuickCompanyOpen}
        onSuccess={(values) => {
          const company = createQuickCompany(values);
          toast.success("Company created", {
            description: `${company.companyName} is now visible in Companies and Billing.`,
          });
        }}
      />
      <QuickCreatePlanModal
        open={isQuickPlanOpen}
        onOpenChange={setQuickPlanOpen}
        onSuccess={(values) => {
          const plan = createQuickPlan(values);
          toast.success("Plan created", {
            description: `${plan.name} is now available in the platform catalog.`,
          });
        }}
      />
    </div>
  );
}
