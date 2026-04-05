"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  AlertTriangle,
  BrainCircuit,
  Download,
  MoreHorizontal,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { TableSection } from "@/components/shared/data-table/table-section";
import { DataTable } from "@/components/shared/data-table/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { SectionCard } from "@/components/shared/section-card";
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
  aiIncidents,
  aiPolicies,
  type AiIncident,
  type AiPolicy,
} from "@/lib/mock/control-room-ops-data";
import { downloadCsvFile } from "@/lib/file-download";

export default function AiGovernancePage() {
  const [policies, setPolicies] = useState<AiPolicy[]>(aiPolicies);
  const [incidents, setIncidents] = useState<AiIncident[]>(aiIncidents);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredPolicies = useMemo(() => {
    return policies.filter((policy) => {
      return statusFilter === "ALL" || policy.status === statusFilter.toLowerCase();
    });
  }, [policies, statusFilter]);

  const activeFiltersCount = statusFilter === "ALL" ? 0 : 1;
  const activePolicies = policies.filter((policy) => policy.status === "active").length;
  const openIncidents = incidents.filter((incident) => incident.status === "open").length;
  const totalCredits = policies.reduce((sum, policy) => sum + policy.usedCredits, 0);

  const exportUsage = () => {
    downloadCsvFile(
      "ai-governance-usage.csv",
      [
        "Capability",
        "Model",
        "Owner",
        "Status",
        "Monthly Credits",
        "Used Credits",
        "Fallback Rate",
        "Guardrail Version",
      ],
      filteredPolicies.map((policy) => [
        policy.capability,
        policy.model,
        policy.owner,
        policy.status,
        policy.monthlyCredits,
        policy.usedCredits,
        policy.fallbackRate,
        policy.guardrailVersion,
      ])
    );
    toast.success("AI governance export downloaded");
  };

  const columns: ColumnDef<AiPolicy>[] = [
    {
      accessorKey: "capability",
      header: "Capability",
      cell: ({ row }) => {
        const policy = row.original;
        return (
          <div className="space-y-1">
            <div className="font-medium">{policy.capability}</div>
            <div className="text-xs text-muted-foreground">{policy.model}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "owner",
      header: "Owner",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} className="w-fit" />,
    },
    {
      id: "usage",
      header: "Usage",
      cell: ({ row }) => {
        const policy = row.original;
        const percent = Math.round((policy.usedCredits / policy.monthlyCredits) * 100);

        return (
          <div className="space-y-1 text-sm">
            <div className="font-medium">
              {policy.usedCredits.toLocaleString()} / {policy.monthlyCredits.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">{percent}% of budget</div>
          </div>
        );
      },
    },
    {
      accessorKey: "fallbackRate",
      header: "Fallback %",
      cell: ({ row }) => `${row.original.fallbackRate}%`,
    },
    {
      accessorKey: "guardrailVersion",
      header: "Guardrails",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const policy = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open AI governance actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setPolicies((current) =>
                    current.map((item) =>
                      item.id === policy.id
                        ? {
                            ...item,
                            status: item.status === "paused" ? "active" : "paused",
                          }
                        : item
                    )
                  );
                  toast.success(
                    policy.status === "paused" ? "Capability resumed" : "Capability paused",
                    { description: policy.capability }
                  );
                }}
              >
                {policy.status === "paused" ? "Resume capability" : "Pause capability"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setPolicies((current) =>
                    current.map((item) =>
                      item.id === policy.id ? { ...item, status: "review" } : item
                    )
                  );
                  toast.success("Policy moved to review", {
                    description: policy.capability,
                  });
                }}
              >
                Flag for review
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
        title="AI Governance & Usage Center"
        description="Manage model routing, credit consumption, guardrail posture, and incident visibility across platform AI capabilities."
        action={
          <Button variant="outline" onClick={exportUsage}>
            <Download className="mr-2 h-4 w-4" />
            Export Usage
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active capabilities"
          value={activePolicies}
          icon={<BrainCircuit className="h-4 w-4" />}
          description="Currently serving traffic"
        />
        <StatCard
          title="Open incidents"
          value={openIncidents}
          icon={<AlertTriangle className="h-4 w-4" />}
          description="Needs governance action"
        />
        <StatCard
          title="Credits consumed"
          value={totalCredits.toLocaleString()}
          icon={<Sparkles className="h-4 w-4" />}
          description="Current monthly usage"
        />
        <StatCard
          title="Guardrail posture"
          value="Stable"
          icon={<ShieldCheck className="h-4 w-4" />}
          description="Core safeguards active"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <TableSection
          title="Capability governance"
          description="Each capability tracks model choice, owner, guardrail version, fallback behavior, and local budget state."
        >
          <DataTable
            columns={columns}
            data={filteredPolicies}
            searchPlaceholder="Search capability, model, owner, or guardrail version..."
            activeFilterCount={activeFiltersCount}
            onResetFilters={() => setStatusFilter("ALL")}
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
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="REVIEW">Review</SelectItem>
                      <SelectItem value="PAUSED">Paused</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            }
            emptyTitle="No AI capabilities configured"
            emptyDescription="Register a capability once you want AI usage, model choices, and guardrails to be visible in the control room."
          />
        </TableSection>

        <SectionCard
          title="Governance incident feed"
          description="Events that need human oversight before AI behavior is considered stable."
        >
          <div className="space-y-3">
            {incidents.map((incident) => (
              <div
                key={incident.id}
                className="rounded-xl border px-4 py-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="font-medium">{incident.capability}</div>
                    <div className="text-sm text-muted-foreground">
                      {incident.summary}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Detected {incident.detectedAt}
                    </div>
                  </div>
                  <div className="space-y-2 text-right">
                    <StatusBadge status={incident.severity} className="w-fit" />
                    <StatusBadge status={incident.status} className="w-fit" />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setIncidents((current) =>
                        current.map((item) =>
                          item.id === incident.id ? { ...item, status: "review" } : item
                        )
                      );
                      toast.success("Incident assigned for review");
                    }}
                  >
                    Assign review
                  </Button>
                  {incident.status !== "resolved" ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setIncidents((current) =>
                          current.map((item) =>
                            item.id === incident.id ? { ...item, status: "resolved" } : item
                          )
                        );
                        toast.success("Incident marked resolved");
                      }}
                    >
                      Mark resolved
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
