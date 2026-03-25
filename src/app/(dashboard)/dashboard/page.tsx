"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { SectionCard } from "@/components/shared/section-card";
import { dashboardData } from "@/lib/mock/dashboard-data";
import { mockLeads } from "@/lib/mock/leads-data";
import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { ticketsData } from "@/lib/mock/tickets-data";
import { QuickCreateCompanyModal } from "@/components/companies/quick-create-company-modal";
import { QuickCreatePlanModal } from "@/components/platform/plans/quick-create-plan-modal";
import {
    Building2,
    CreditCard,
    Users,
    Headset,
    Ticket,
    Banknote,
    PlusCircle,
    Activity,
    AlertTriangle,
    MoreHorizontal,
} from "lucide-react";
import {
    Area,
    AreaChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Bar,
    BarChart,
} from "recharts";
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

export default function DashboardPage() {
    const router = useRouter();
    const { kpis, revenueTrend, companyGrowth, recentActivity, upcomingRenewals } = dashboardData;
    const arr = kpis.monthlyRevenue * 12;

    const [isQuickCompanyOpen, setQuickCompanyOpen] = useState(false);
    const [isQuickPlanOpen, setQuickPlanOpen] = useState(false);
    const [revenueRange, setRevenueRange] = useState<"30d" | "3m" | "6m" | "12m">("6m");
    const [companyGrowthView, setCompanyGrowthView] = useState<"monthly" | "quarterly" | "yearly">("monthly");

    const recentLeads = mockLeads.slice(0, 5);

    const subscriptionHealth = {
        active: subscriptionsData.filter((s) => s.status === "ACTIVE").length,
        trial: subscriptionsData.filter((s) => s.status === "TRIAL").length,
        pastDue: subscriptionsData.filter((s) => s.status === "PAST_DUE").length,
        cancelled: subscriptionsData.filter((s) => s.status === "CANCELLED").length,
    };

    const supportStatus = {
        open: ticketsData.filter((t) => t.status === "OPEN").length,
        inProgress: ticketsData.filter((t) => t.status === "IN_PROGRESS").length,
        waitingCustomer: ticketsData.filter((t) => t.status === "WAITING_CUSTOMER").length,
        resolved: ticketsData.filter((t) => t.status === "RESOLVED").length,
    };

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
            companies: monthlyCompanyGrowth.slice(0, 3).reduce((acc, item) => acc + item.companies, 0),
        },
        {
            label: "Q2",
            companies: monthlyCompanyGrowth.slice(3, 6).reduce((acc, item) => acc + item.companies, 0),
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
                            <PlusCircle className="h-4 w-4 mr-1.5" />
                            Create Company
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setQuickPlanOpen(true)}>
                            <PlusCircle className="h-4 w-4 mr-1.5" />
                            Create Plan
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => router.push("/billing/reports")}
                        >
                            View Reports
                        </Button>
                    </div>
                }
            />

            {/* Platform Overview KPIs */}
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
                        href="/subscriptions"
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
                        href="/subscriptions?status=trial"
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

            {/* Revenue Metrics */}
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
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={filteredRevenueTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis
                                    stroke="hsl(var(--muted-foreground))"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) => `$${value / 1000}k`}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                                    itemStyle={{ color: "hsl(var(--foreground))" }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" />
                            </AreaChart>
                        </ResponsiveContainer>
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
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={companyGrowthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: "hsl(var(--muted))" }}
                                    contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                                />
                                <Bar dataKey="companies" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </SectionCard>
            </div>

            {/* Recent activity & renewals */}
            <div className="grid gap-4 md:grid-cols-2">
                <SectionCard title="Recent Activity">
                    <div className="space-y-4">
                        {recentActivity.map((activity) => (
                            <div
                                key={activity.id}
                                className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0"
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
                                className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0"
                            >
                                <div>
                                    <p className="text-sm font-medium">{renewal.company}</p>
                                    <p className="text-xs text-muted-foreground">Due: {renewal.date}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="text-sm font-medium">
                                        ${renewal.amount.toLocaleString()}
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 p-0 data-[state=open]:bg-muted"
                                            >
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    // View Company (navigate in future)
                                                }}
                                            >
                                                View Company
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    // Send Renewal Reminder (mock)
                                                }}
                                            >
                                                Send Renewal Reminder
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    // Generate Invoice (mock)
                                                }}
                                            >
                                                Generate Invoice
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        ))}
                    </div>
                </SectionCard>
            </div>

            {/* Recent Leads, Subscription Health, Support Status */}
            <div className="grid gap-4 lg:grid-cols-3">
                <SectionCard title="Recent Leads" description="Latest leads across all workspaces.">
                    <div className="space-y-3">
                        {recentLeads.map((lead) => (
                            <div
                                key={lead.id}
                                className="flex items-start justify-between border-b last:border-0 pb-3 last:pb-0"
                            >
                                <div>
                                    <p className="text-sm font-medium">{lead.leadName}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {lead.companyName} · {lead.industry}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs rounded-full bg-muted px-2 py-0.5">
                                        {lead.stage.replace("_", " ")}
                                    </span>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger>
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
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    // View Lead - navigate to lead detail in future
                                                }}
                                            >
                                                View Lead
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    // Create Deal from lead (mock)
                                                }}
                                            >
                                                Create Deal
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    // Schedule Demo for lead (mock)
                                                }}
                                            >
                                                Schedule Demo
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
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/subscriptions?status=active")}
                        >
                            <span>Active</span>
                            <span className="font-semibold text-emerald-600">
                                {subscriptionHealth.active}
                            </span>
                        </div>
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/subscriptions?status=trial")}
                        >
                            <span>Trial</span>
                            <span className="font-semibold text-sky-600">
                                {subscriptionHealth.trial}
                            </span>
                        </div>
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/subscriptions?status=past_due")}
                        >
                            <span>Past due</span>
                            <span className="font-semibold text-amber-600">
                                {subscriptionHealth.pastDue}
                            </span>
                        </div>
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/subscriptions?status=cancelled")}
                        >
                            <span>Cancelled</span>
                            <span className="font-semibold text-muted-foreground">
                                {subscriptionHealth.cancelled}
                            </span>
                        </div>
                    </div>
                </SectionCard>

                <SectionCard
                    title="Support Status"
                    description="Snapshot of support ticket workload."
                >
                    <div className="space-y-2 text-sm">
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/support/tickets?status=open")}
                        >
                            <span>Open</span>
                            <span className="font-semibold text-destructive flex items-center gap-1">
                                <AlertTriangle className="h-3 w-3" />
                                {supportStatus.open}
                            </span>
                        </div>
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/support/tickets?status=in_progress")}
                        >
                            <span>In progress</span>
                            <span className="font-semibold text-amber-600">
                                {supportStatus.inProgress}
                            </span>
                        </div>
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/support/tickets?status=waiting")}
                        >
                            <span>Waiting customer</span>
                            <span className="font-semibold text-sky-600">
                                {supportStatus.waitingCustomer}
                            </span>
                        </div>
                        <div
                            className="flex items-center justify-between rounded-md border px-3 py-2 cursor-pointer hover:bg-muted/60"
                            onClick={() => router.push("/support/tickets?status=resolved")}
                        >
                            <span>Resolved (last 30 days)</span>
                            <span className="font-semibold text-emerald-600">
                                {supportStatus.resolved}
                            </span>
                        </div>
                    </div>
                </SectionCard>
            </div>

            <QuickCreateCompanyModal
                open={isQuickCompanyOpen}
                onOpenChange={setQuickCompanyOpen}
            />
            <QuickCreatePlanModal
                open={isQuickPlanOpen}
                onOpenChange={setQuickPlanOpen}
            />
        </div>
    );
}

