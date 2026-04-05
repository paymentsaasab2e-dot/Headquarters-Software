"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Activity,
  BarChart3,
  CalendarClock,
  Download,
  MoreHorizontal,
  Plus,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { SectionCard } from "@/components/shared/section-card";
import { TableSection } from "@/components/shared/data-table/table-section";
import { DataTable } from "@/components/shared/data-table/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { downloadCsvFile } from "@/lib/file-download";
import { useControlRoomStore } from "@/lib/control-room-store";
import type { AnalyticsReport } from "@/lib/mock/control-room-ops-data";

export default function AnalyticsPage() {
  const router = useRouter();
  const { addAnalyticsReport, state, updateAnalyticsReport } = useControlRoomStore();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [draftReportName, setDraftReportName] = useState("");
  const [draftModule, setDraftModule] = useState("Billing");
  const [draftFrequency, setDraftFrequency] = useState<"DAILY" | "WEEKLY" | "MONTHLY">("WEEKLY");
  const reports = state.analyticsReports;

  const activeFiltersCount =
    (statusFilter !== "ALL" ? 1 : 0) + (moduleFilter !== "ALL" ? 1 : 0);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesStatus =
        statusFilter === "ALL" || report.status === statusFilter.toLowerCase();
      const matchesModule =
        moduleFilter === "ALL" || report.module === moduleFilter;

      return matchesStatus && matchesModule;
    });
  }, [moduleFilter, reports, statusFilter]);

  const scheduledCount = reports.filter((report) => report.status === "scheduled").length;
  const pausedCount = reports.filter((report) => report.status === "paused").length;
  const totalRecipients = reports.reduce((sum, report) => sum + report.recipients, 0);
  const connectedSignals = useMemo(() => {
    const liveSignals = [...state.analyticsSignals];

    const criticalHealthAccounts = state.customerHealthAccounts.filter(
      (account) => account.health === "critical" || account.health === "at_risk"
    ).length;
    if (criticalHealthAccounts > 0) {
      liveSignals.unshift({
        id: "signal-live-health",
        title: `${criticalHealthAccounts} customer accounts need intervention`,
        description: "Customer Health is surfacing renewal or adoption risk that should influence the executive cadence.",
        severity: "critical",
        href: "/customer-health",
      });
    }

    const openComplianceExceptions = state.complianceExceptions.filter(
      (exception) => exception.status === "open"
    ).length;
    if (openComplianceExceptions > 0) {
      liveSignals.push({
        id: "signal-live-compliance",
        title: `${openComplianceExceptions} compliance exceptions remain open`,
        description: "Open governance items should stay visible in the analytics layer until owners clear them.",
        severity: "watch",
        href: "/compliance",
      });
    }

    return liveSignals.slice(0, 5);
  }, [state.analyticsSignals, state.complianceExceptions, state.customerHealthAccounts]);

  const exportSnapshot = () => {
    downloadCsvFile(
      "analytics-report-catalog.csv",
      ["Report", "Module", "Owner", "Frequency", "Status", "Last Run", "Next Run", "Recipients"],
      filteredReports.map((report) => [
        report.name,
        report.module,
        report.owner,
        report.frequency,
        report.status,
        report.lastRun,
        report.nextRun,
        report.recipients,
      ])
    );
    toast.success("Analytics catalog exported");
  };

  const createReport = () => {
    if (!draftReportName.trim()) {
      toast.error("Enter a report name before scheduling.");
      return;
    }

    const report: AnalyticsReport = {
      id: `report-${Date.now()}`,
      name: draftReportName.trim(),
      module: draftModule,
      owner: "Platform Ops",
      frequency: draftFrequency,
      status: "scheduled",
      lastRun: "Not run",
      nextRun: "Next scheduled cycle",
      recipients: 6,
    };

    addAnalyticsReport(report);
    setDraftReportName("");
    setDraftModule("Billing");
    setDraftFrequency("WEEKLY");
    setIsScheduleOpen(false);
    toast.success("Analytics digest scheduled", {
      description: `${report.name} was added to the reporting calendar.`,
    });
  };

  const columns: ColumnDef<AnalyticsReport>[] = [
    {
      accessorKey: "name",
      header: "Report",
      cell: ({ row }) => {
        const report = row.original;
        return (
          <div className="space-y-1">
            <div className="font-medium">{report.name}</div>
            <div className="text-xs text-muted-foreground">{report.module}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "owner",
      header: "Owner",
    },
    {
      accessorKey: "frequency",
      header: "Frequency",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} className="w-fit" />,
    },
    {
      accessorKey: "nextRun",
      header: "Next Run",
    },
    {
      accessorKey: "recipients",
      header: "Recipients",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const report = row.original;
        const isPaused = report.status === "paused";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open report actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  updateAnalyticsReport(report.id, {
                    lastRun: "Triggered manually just now",
                  });
                  toast.success("Report run recorded", {
                    description: `${report.name} was triggered in the frontend shell.`,
                  });
                }}
              >
                Run now
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateAnalyticsReport(report.id, {
                    status: isPaused ? "scheduled" : "paused",
                  });
                  toast.success(isPaused ? "Report resumed" : "Report paused", {
                    description: report.name,
                  });
                }}
              >
                {isPaused ? "Resume schedule" : "Pause schedule"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/customer-health")}>
                Open linked health view
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Analytics"
        description="Track cross-tenant revenue, health, delivery, and governance signals from a single executive reporting surface."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={exportSnapshot}>
              <Download className="mr-2 h-4 w-4" />
              Export Snapshot
            </Button>
            <Button onClick={() => setIsScheduleOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Schedule Digest
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Scheduled reports"
          value={scheduledCount}
          icon={<CalendarClock className="h-4 w-4" />}
          description="Active report schedules"
        />
        <StatCard
          title="Paused reports"
          value={pausedCount}
          icon={<Activity className="h-4 w-4" />}
          description="Needs owner review"
        />
        <StatCard
          title="Recipients covered"
          value={totalRecipients}
          icon={<BarChart3 className="h-4 w-4" />}
          description="Across active digests"
        />
        <StatCard
          title="Signal feed"
          value={connectedSignals.length}
          icon={<Activity className="h-4 w-4" />}
          description="Current executive watchpoints"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr]">
        <TableSection
          title="Report catalog"
          description="Reporting schedules that keep revenue, customer health, implementation, and AI operations visible."
        >
          <DataTable
            columns={columns}
            data={filteredReports}
            searchPlaceholder="Search report name, owner, or module..."
            activeFilterCount={activeFiltersCount}
            onResetFilters={() => {
              setStatusFilter("ALL");
              setModuleFilter("ALL");
            }}
            advancedFilters={
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                  <Select
                    value={statusFilter}
                    onValueChange={(value) => setStatusFilter(value ?? "ALL")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All statuses</SelectItem>
                      <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                      <SelectItem value="PAUSED">Paused</SelectItem>
                      <SelectItem value="DRAFT">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">Module</Label>
                  <Select
                    value={moduleFilter}
                    onValueChange={(value) => setModuleFilter(value ?? "ALL")}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All modules" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All modules</SelectItem>
                      <SelectItem value="Billing">Billing</SelectItem>
                      <SelectItem value="Customer Health">Customer Health</SelectItem>
                      <SelectItem value="AI Governance">AI Governance</SelectItem>
                      <SelectItem value="Implementation">Implementation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            }
            emptyTitle="No reports configured yet"
            emptyDescription="Schedule executive and operating digests to make the analytics layer feel alive before backend orchestration lands."
          />
        </TableSection>

        <SectionCard
          title="Executive signals"
          description="Frontline platform signals that should influence billing, support, and customer success action."
        >
          <div className="space-y-3">
            {connectedSignals.map((signal) => (
              <button
                key={signal.id}
                type="button"
                onClick={() => router.push(signal.href)}
                className="flex w-full items-start justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors hover:bg-muted/40"
              >
                <div className="space-y-1">
                  <div className="font-medium">{signal.title}</div>
                  <div className="text-sm text-muted-foreground">{signal.description}</div>
                </div>
                <StatusBadge status={signal.severity} className="w-fit shrink-0" />
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule analytics digest</DialogTitle>
            <DialogDescription>
              Create a frontend-only reporting schedule so leadership workflows feel complete before backend scheduling is wired.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="report-name">Report name</Label>
              <Input
                id="report-name"
                value={draftReportName}
                onChange={(event) => setDraftReportName(event.target.value)}
                placeholder="Quarterly platform performance digest"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Module focus</Label>
                <Select
                  value={draftModule}
                  onValueChange={(value) => setDraftModule(value ?? "Billing")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select module" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Billing">Billing</SelectItem>
                    <SelectItem value="Customer Health">Customer Health</SelectItem>
                    <SelectItem value="AI Governance">AI Governance</SelectItem>
                    <SelectItem value="Implementation">Implementation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select
                  value={draftFrequency}
                  onValueChange={(value) =>
                    setDraftFrequency(value as "DAILY" | "WEEKLY" | "MONTHLY")
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsScheduleOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createReport}>Schedule Digest</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
