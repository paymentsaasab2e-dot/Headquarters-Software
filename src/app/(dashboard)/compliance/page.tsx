"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  AlertTriangle,
  Download,
  MoreHorizontal,
  ShieldCheck,
  ShieldQuestion,
  UserRoundCheck,
} from "lucide-react";

import type { ComplianceException } from "@/lib/mock/control-room-ops-data";
import { useControlRoomStore } from "@/lib/control-room-store";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { TableSection } from "@/components/shared/data-table/table-section";
import { DataTable } from "@/components/shared/data-table/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { downloadCsvFile } from "@/lib/file-download";

export default function CompliancePage() {
  const { state, updateComplianceException } = useControlRoomStore();
  const exceptions = state.complianceExceptions;
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [areaFilter, setAreaFilter] = useState("ALL");
  const [selectedExceptionId, setSelectedExceptionId] = useState<string | null>(null);

  const selectedException =
    exceptions.find((exception) => exception.id === selectedExceptionId) ?? null;

  const filteredExceptions = useMemo(() => {
    return exceptions.filter((exception) => {
      const matchesSeverity =
        severityFilter === "ALL" || exception.severity === severityFilter.toLowerCase();
      const matchesArea = areaFilter === "ALL" || exception.area === areaFilter;
      return matchesSeverity && matchesArea;
    });
  }, [areaFilter, exceptions, severityFilter]);

  const activeFiltersCount =
    (severityFilter !== "ALL" ? 1 : 0) + (areaFilter !== "ALL" ? 1 : 0);

  const openCount = exceptions.filter((item) => item.status === "open").length;
  const criticalCount = exceptions.filter((item) => item.severity === "critical").length;
  const reviewCount = exceptions.filter((item) => item.status === "review").length;

  const exportBoard = () => {
    downloadCsvFile(
      "compliance-exceptions.csv",
      ["Company", "Area", "Severity", "Status", "Owner", "Due Date", "Description"],
      filteredExceptions.map((exception) => [
        exception.companyName,
        exception.area,
        exception.severity,
        exception.status,
        exception.owner,
        exception.dueDate,
        exception.description,
      ])
    );
    toast.success("Compliance board exported");
  };

  const columns: ColumnDef<ComplianceException>[] = [
    { accessorKey: "companyName", header: "Company" },
    { accessorKey: "area", header: "Area" },
    {
      accessorKey: "severity",
      header: "Severity",
      cell: ({ row }) => <StatusBadge status={row.original.severity} className="w-fit" />,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} className="w-fit" />,
    },
    { accessorKey: "owner", header: "Owner" },
    { accessorKey: "dueDate", header: "Due Date" },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const exception = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open exception actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedExceptionId(exception.id)}>
                View exception
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateComplianceException(exception.id, { status: "review" });
                  toast.success("Exception moved to review");
                }}
              >
                Move to review
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateComplianceException(exception.id, { status: "resolved" });
                  toast.success("Exception resolved");
                }}
              >
                Mark resolved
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
        title="Compliance Exceptions Board"
        description="Surface payroll, security, workflow, and billing exceptions before they become tenant-facing incidents."
        action={
          <Button variant="outline" onClick={exportBoard}>
            <Download className="mr-2 h-4 w-4" />
            Export Board
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Open exceptions" value={openCount} icon={<ShieldQuestion className="h-4 w-4" />} description="Needs ownership" />
        <StatCard title="Critical exceptions" value={criticalCount} icon={<AlertTriangle className="h-4 w-4" />} description="Highest platform risk" />
        <StatCard title="In review" value={reviewCount} icon={<UserRoundCheck className="h-4 w-4" />} description="Under active triage" />
        <StatCard title="Control posture" value="Tracked" icon={<ShieldCheck className="h-4 w-4" />} description="Cross-functional ownership" />
      </div>

      <TableSection
        title="Exception registry"
        description="This board gives operations, finance, and security one view of outstanding exceptions across tenants."
      >
        <DataTable
          columns={columns}
          data={filteredExceptions}
          searchPlaceholder="Search company, owner, description, or area..."
          activeFilterCount={activeFiltersCount}
          onResetFilters={() => {
            setSeverityFilter("ALL");
            setAreaFilter("ALL");
          }}
          advancedFilters={
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Severity</Label>
                <Select value={severityFilter} onValueChange={(value) => setSeverityFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All severities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All severities</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="CRITICAL">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Area</Label>
                <Select value={areaFilter} onValueChange={(value) => setAreaFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All areas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All areas</SelectItem>
                    <SelectItem value="PAYROLL">Payroll</SelectItem>
                    <SelectItem value="SECURITY">Security</SelectItem>
                    <SelectItem value="DATA_RETENTION">Data Retention</SelectItem>
                    <SelectItem value="WORKFLOW">Workflow</SelectItem>
                    <SelectItem value="BILLING">Billing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          }
          emptyTitle="No compliance exceptions found"
          emptyDescription="When governance, billing, or security exceptions are detected, they will appear here for action."
        />
      </TableSection>

      <Sheet open={Boolean(selectedException)} onOpenChange={(open) => !open && setSelectedExceptionId(null)}>
        <SheetContent className="w-full p-0 sm:max-w-xl">
          {selectedException ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b px-6 py-5 text-left">
                <SheetTitle>{selectedException.companyName}</SheetTitle>
                <SheetDescription>
                  {selectedException.area} exception - owner {selectedException.owner}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-6 py-5">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={selectedException.severity} className="w-fit" />
                  <StatusBadge status={selectedException.status} className="w-fit" />
                </div>
                <div className="rounded-xl border bg-muted/20 p-4 text-sm">
                  <div className="font-medium">Exception summary</div>
                  <div className="mt-2 text-muted-foreground">
                    {selectedException.description}
                  </div>
                </div>
                <div className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
                  <div>
                    <div className="text-muted-foreground">Owner</div>
                    <div className="font-medium">{selectedException.owner}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Due date</div>
                    <div className="font-medium">{selectedException.dueDate}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      updateComplianceException(selectedException.id, { status: "review" });
                      toast.success("Exception moved to review");
                    }}
                  >
                    Move to review
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      toast.success("Owner notified", {
                        description: `${selectedException.owner} received a compliance reminder.`,
                      });
                    }}
                  >
                    Notify owner
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
