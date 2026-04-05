"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  AlertOctagon,
  Clock3,
  Download,
  MoreHorizontal,
  ShieldAlert,
  Siren,
} from "lucide-react";

import type { IncidentRecord } from "@/lib/mock/control-room-ops-data";
import { useControlRoomStore } from "@/lib/control-room-store";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { TableSection } from "@/components/shared/data-table/table-section";
import { DataTable } from "@/components/shared/data-table/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { SectionCard } from "@/components/shared/section-card";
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

export default function IncidentMonitorPage() {
  const { addIncidentRecord, state, updateIncidentRecord } = useControlRoomStore();
  const incidents = state.incidentRecords;
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isDeclareOpen, setIsDeclareOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<"medium" | "high" | "critical">("high");

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSeverity =
        severityFilter === "ALL" || incident.severity === severityFilter.toLowerCase();
      const matchesStatus =
        statusFilter === "ALL" || incident.status === statusFilter.toLowerCase();
      return matchesSeverity && matchesStatus;
    });
  }, [incidents, severityFilter, statusFilter]);

  const activeFiltersCount =
    (severityFilter !== "ALL" ? 1 : 0) + (statusFilter !== "ALL" ? 1 : 0);

  const openIncidents = incidents.filter((incident) => incident.status === "open").length;
  const criticalIncidents = incidents.filter((incident) => incident.severity === "critical").length;
  const breachedQueues = state.slaQueues.filter((queue) => queue.status === "critical").length;

  const exportIncidents = () => {
    downloadCsvFile(
      "incident-monitor.csv",
      ["Incident", "Severity", "Status", "Commander", "Started At", "Modules", "SLA Minutes", "Update Count"],
      filteredIncidents.map((incident) => [
        incident.title,
        incident.severity,
        incident.status,
        incident.commander,
        incident.startedAt,
        incident.impactedModules.join(", "),
        incident.slaMinutes,
        incident.updateCount,
      ])
    );
    toast.success("Incident report exported");
  };

  const declareIncident = () => {
    if (!title.trim()) {
      toast.error("Enter an incident title before declaring it.");
      return;
    }

    addIncidentRecord({
      id: `inc-${Date.now()}`,
      title: title.trim(),
      severity,
      status: "open",
      commander: "Platform Support",
      startedAt: "2026-03-30 09:40",
      impactedModules: ["Platform"],
      slaMinutes: severity === "critical" ? 30 : severity === "high" ? 60 : 120,
      updateCount: 1,
    });
    setTitle("");
    setSeverity("high");
    setIsDeclareOpen(false);
    toast.success("Incident declared");
  };

  const columns: ColumnDef<IncidentRecord>[] = [
    {
      accessorKey: "title",
      header: "Incident",
      cell: ({ row }) => {
        const incident = row.original;
        return (
          <div className="space-y-1">
            <div className="font-medium">{incident.title}</div>
            <div className="text-xs text-muted-foreground">
              {incident.impactedModules.join(", ")}
            </div>
          </div>
        );
      },
    },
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
    { accessorKey: "commander", header: "Commander" },
    { accessorKey: "slaMinutes", header: "SLA (mins)" },
    { accessorKey: "updateCount", header: "Updates" },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const incident = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open incident actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  updateIncidentRecord(incident.id, (item) => ({
                    ...item,
                    updateCount: item.updateCount + 1,
                  }));
                  toast.success("Incident update posted");
                }}
              >
                Post update
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateIncidentRecord(incident.id, { status: "review" });
                  toast.success("Incident moved to monitoring");
                }}
              >
                Move to review
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateIncidentRecord(incident.id, { status: "resolved" });
                  toast.success("Incident resolved");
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
        title="SLA / Incident Monitor"
        description="Coordinate platform incidents, queue breaches, and cross-functional response before tenant experience degrades further."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={exportIncidents}>
              <Download className="mr-2 h-4 w-4" />
              Export Incidents
            </Button>
            <Button onClick={() => setIsDeclareOpen(true)}>
              <Siren className="mr-2 h-4 w-4" />
              Declare Incident
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Open incidents" value={openIncidents} icon={<AlertOctagon className="h-4 w-4" />} description="Active response items" />
        <StatCard title="Critical incidents" value={criticalIncidents} icon={<ShieldAlert className="h-4 w-4" />} description="Highest urgency" />
        <StatCard title="Breached queues" value={breachedQueues} icon={<Clock3 className="h-4 w-4" />} description="SLA at risk" />
        <StatCard title="Queue posture" value="Tracked" icon={<Siren className="h-4 w-4" />} description="Ops response active" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <TableSection
          title="Incident registry"
          description="Active and recent incidents across billing, integrations, notifications, and platform operations."
        >
          <DataTable
            columns={columns}
            data={filteredIncidents}
            searchPlaceholder="Search incident, commander, module, or severity..."
            activeFilterCount={activeFiltersCount}
            onResetFilters={() => {
              setSeverityFilter("ALL");
              setStatusFilter("ALL");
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
                  <Label className="text-xs font-medium text-muted-foreground">Status</Label>
                  <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value ?? "ALL")}>
                    <SelectTrigger>
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All statuses</SelectItem>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="REVIEW">Review</SelectItem>
                      <SelectItem value="RESOLVED">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            }
            emptyTitle="No incidents found"
            emptyDescription="Declare platform incidents here to keep severity, ownership, and update flow visible."
          />
        </TableSection>

        <SectionCard
          title="SLA queues"
          description="Queues trending toward breach need earlier intervention and ownership."
        >
          <div className="space-y-3">
            {state.slaQueues.map((queue) => (
              <div key={queue.id} className="rounded-xl border px-4 py-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="font-medium">{queue.queue}</div>
                    <div className="text-sm text-muted-foreground">Owner {queue.owner}</div>
                  </div>
                  <StatusBadge status={queue.status} className="w-fit" />
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Target</span>
                  <span className="font-medium">{queue.targetMinutes} mins</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Actual</span>
                  <span className="font-medium">{queue.actualMinutes} mins</span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <Dialog open={isDeclareOpen} onOpenChange={setIsDeclareOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Declare platform incident</DialogTitle>
            <DialogDescription>
              Create a frontend response record so severity, commander, and update cadence are explicit before backend incident tooling exists.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="incident-title">Incident title</Label>
              <Input
                id="incident-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Payroll export queue delayed for enterprise tenants"
              />
            </div>
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select value={severity} onValueChange={(value) => setSeverity(value as "medium" | "high" | "critical")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeclareOpen(false)}>
              Cancel
            </Button>
            <Button onClick={declareIncident}>Declare Incident</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
