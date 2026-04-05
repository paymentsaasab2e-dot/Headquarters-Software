"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  CheckCircle2,
  MoreHorizontal,
  PlayCircle,
  Plus,
  Rocket,
  ShieldAlert,
  TimerReset,
} from "lucide-react";

import { useControlRoomStore } from "@/lib/control-room-store";
import type { TenantOnboardingWorkspace } from "@/lib/mock/control-room-ops-data";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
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
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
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

const STAGES: TenantOnboardingWorkspace["stage"][] = [
  "DISCOVERY",
  "KYC",
  "CONFIGURATION",
  "TRAINING",
  "READY",
  "LIVE",
];

export default function TenantOnboardingPage() {
  const { addTenantOnboardingWorkspace, state, updateTenantOnboardingWorkspace } =
    useControlRoomStore();
  const workspaces = state.tenantOnboardingWorkspaces;
  const [stageFilter, setStageFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [workspaceSlug, setWorkspaceSlug] = useState("");
  const [planName, setPlanName] = useState("Growth");

  const selectedWorkspace =
    workspaces.find((workspace) => workspace.id === selectedWorkspaceId) ?? null;

  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((workspace) => {
      const matchesStage = stageFilter === "ALL" || workspace.stage === stageFilter;
      const matchesStatus =
        statusFilter === "ALL" || workspace.status === statusFilter.toLowerCase();

      return matchesStage && matchesStatus;
    });
  }, [stageFilter, statusFilter, workspaces]);

  const activeFiltersCount =
    (stageFilter !== "ALL" ? 1 : 0) + (statusFilter !== "ALL" ? 1 : 0);

  const blockedCount = workspaces.filter((item) => item.status === "blocked").length;
  const readyCount = workspaces.filter((item) => item.stage === "READY").length;
  const liveCount = workspaces.filter((item) => item.stage === "LIVE").length;

  const advanceStage = (workspace: TenantOnboardingWorkspace) => {
    const currentIndex = STAGES.indexOf(workspace.stage);
    const nextStage = STAGES[Math.min(currentIndex + 1, STAGES.length - 1)];
    const nextStatus = nextStage === "LIVE" ? "completed" : "in_progress";

    updateTenantOnboardingWorkspace(workspace.id, (item) => ({
      ...item,
      stage: nextStage,
      status: nextStatus,
      tasksCompleted:
        nextStage === "LIVE"
          ? item.tasksTotal
          : Math.min(item.tasksTotal, item.tasksCompleted + 2),
      blocker: undefined,
    }));

    toast.success(nextStage === "LIVE" ? "Tenant launched" : "Onboarding advanced", {
      description: `${workspace.companyName} is now in ${nextStage.toLowerCase()} stage.`,
    });
  };

  const createWorkspace = () => {
    if (!companyName.trim() || !workspaceSlug.trim()) {
      toast.error("Enter a company name and workspace slug.");
      return;
    }

    const record: TenantOnboardingWorkspace = {
      id: `onb-${Date.now()}`,
      companyId: `draft-${Date.now()}`,
      companyName: companyName.trim(),
      workspace: `${workspaceSlug.trim()}.saasa.app`,
      planName,
      owner: "Platform Sales",
      implementationOwner: "Implementation PMO",
      stage: "DISCOVERY",
      status: "pending",
      tasksCompleted: 0,
      tasksTotal: 10,
      modules: ["Core HR"],
      kickOffDate: "2026-04-02",
      goLiveDate: "2026-04-21",
    };

    addTenantOnboardingWorkspace(record);
    setCompanyName("");
    setWorkspaceSlug("");
    setPlanName("Growth");
    setIsCreateOpen(false);
    toast.success("Tenant onboarding created", {
      description: `${record.companyName} is now queued for discovery and workspace provisioning.`,
    });
  };

  const columns: ColumnDef<TenantOnboardingWorkspace>[] = [
    {
      accessorKey: "companyName",
      header: "Workspace",
      cell: ({ row }) => {
        const workspace = row.original;
        return (
          <div className="space-y-1">
            <div className="font-medium">{workspace.companyName}</div>
            <div className="text-xs text-muted-foreground">{workspace.workspace}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "stage",
      header: "Stage",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} className="w-fit" />,
    },
    {
      id: "checklist",
      header: "Checklist",
      cell: ({ row }) => {
        const workspace = row.original;
        const progress = Math.round((workspace.tasksCompleted / workspace.tasksTotal) * 100);
        return (
          <div className="min-w-[170px] space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {workspace.tasksCompleted}/{workspace.tasksTotal} tasks
              </span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        );
      },
    },
    {
      accessorKey: "implementationOwner",
      header: "Owner",
    },
    {
      accessorKey: "goLiveDate",
      header: "Go-live",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const workspace = row.original;
        const isBlocked = workspace.status === "blocked";
        const isLive = workspace.stage === "LIVE";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open onboarding actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedWorkspaceId(workspace.id)}>
                View checklist
              </DropdownMenuItem>
              {!isLive ? (
                <DropdownMenuItem onClick={() => advanceStage(workspace)}>
                  Advance stage
                </DropdownMenuItem>
              ) : null}
              {isBlocked ? (
                <DropdownMenuItem
                  onClick={() => {
                    updateTenantOnboardingWorkspace(workspace.id, {
                      status: "in_progress",
                      blocker: undefined,
                    });
                    toast.success("Blocker cleared", {
                      description: workspace.companyName,
                    });
                  }}
                >
                  Clear blocker
                </DropdownMenuItem>
              ) : null}
              {workspace.stage === "READY" ? (
                <DropdownMenuItem onClick={() => advanceStage(workspace)}>
                  Approve launch
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant Onboarding Wizard"
        description="Provision, validate, and launch new customer workspaces with a platform-level onboarding queue."
        action={
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Onboarding
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Queued workspaces"
          value={workspaces.length}
          icon={<PlayCircle className="h-4 w-4" />}
          description="Across discovery to go-live"
        />
        <StatCard
          title="Blocked items"
          value={blockedCount}
          icon={<ShieldAlert className="h-4 w-4" />}
          description="Needs platform intervention"
        />
        <StatCard
          title="Ready to launch"
          value={readyCount}
          icon={<TimerReset className="h-4 w-4" />}
          description="Pending activation approval"
        />
        <StatCard
          title="Recently launched"
          value={liveCount}
          icon={<Rocket className="h-4 w-4" />}
          description="Live workspaces in this queue"
        />
      </div>

      <TableSection
        title="Onboarding queue"
        description="Use the queue to move tenants from commercial handoff into provisioned, trained, and live environments."
      >
        <DataTable
          columns={columns}
          data={filteredWorkspaces}
          searchPlaceholder="Search company, workspace, owner, or plan..."
          activeFilterCount={activeFiltersCount}
          onResetFilters={() => {
            setStageFilter("ALL");
            setStatusFilter("ALL");
          }}
          advancedFilters={
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Stage</Label>
                <Select value={stageFilter} onValueChange={(value) => setStageFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All stages" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All stages</SelectItem>
                    {STAGES.map((stage) => (
                      <SelectItem key={stage} value={stage}>
                        {stage.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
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
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="IN_PROGRESS">In progress</SelectItem>
                    <SelectItem value="BLOCKED">Blocked</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          }
          emptyTitle="No onboarding workspaces yet"
          emptyDescription="Create an onboarding record to capture commercial handoff, workspace setup, and launch readiness."
        />
      </TableSection>

      <Sheet open={Boolean(selectedWorkspace)} onOpenChange={(open) => !open && setSelectedWorkspaceId(null)}>
        <SheetContent className="w-full p-0 sm:max-w-xl">
          {selectedWorkspace ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b px-6 py-5 text-left">
                <SheetTitle>{selectedWorkspace.companyName}</SheetTitle>
                <SheetDescription>
                  {selectedWorkspace.workspace} - {selectedWorkspace.planName}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-6 py-5">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">Launch progress</div>
                      <div className="text-sm text-muted-foreground">
                        Stage {selectedWorkspace.stage.toLowerCase()} - owner {selectedWorkspace.implementationOwner}
                      </div>
                    </div>
                    <StatusBadge status={selectedWorkspace.status} className="w-fit" />
                  </div>
                  <div className="mt-4">
                    <Progress value={(selectedWorkspace.tasksCompleted / selectedWorkspace.tasksTotal) * 100} className="h-2" />
                    <div className="mt-2 text-sm text-muted-foreground">
                      {selectedWorkspace.tasksCompleted} of {selectedWorkspace.tasksTotal} checklist items completed
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold">Enabled modules</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedWorkspace.modules.map((module) => (
                      <Badge key={module} variant="outline" className="border-0 bg-primary/10 text-primary">
                        {module}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
                  <div>
                    <div className="text-muted-foreground">Kickoff date</div>
                    <div className="font-medium">{selectedWorkspace.kickOffDate}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Target go-live</div>
                    <div className="font-medium">{selectedWorkspace.goLiveDate}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Commercial owner</div>
                    <div className="font-medium">{selectedWorkspace.owner}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Implementation owner</div>
                    <div className="font-medium">{selectedWorkspace.implementationOwner}</div>
                  </div>
                </div>

                {selectedWorkspace.blocker ? (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                    <div className="font-medium">Current blocker</div>
                    <div className="mt-1">{selectedWorkspace.blocker}</div>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  {selectedWorkspace.stage !== "LIVE" ? (
                    <Button onClick={() => advanceStage(selectedWorkspace)}>Advance Stage</Button>
                  ) : null}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedWorkspaceId(null);
                      toast.success("Implementation owner notified", {
                        description: `${selectedWorkspace.implementationOwner} received a local reminder.`,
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

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create onboarding workspace</DialogTitle>
            <DialogDescription>
              Capture the tenant handoff as soon as commercial approval is complete.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="tenant-name">Company name</Label>
              <Input
                id="tenant-name"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                placeholder="Northwind Foods"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workspace-slug">Workspace slug</Label>
              <Input
                id="workspace-slug"
                value={workspaceSlug}
                onChange={(event) => setWorkspaceSlug(event.target.value)}
                placeholder="northwind"
              />
            </div>
            <div className="space-y-2">
              <Label>Plan</Label>
              <Select value={planName} onValueChange={(value) => setPlanName(value ?? "Growth")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Starter">Starter</SelectItem>
                  <SelectItem value="Growth">Growth</SelectItem>
                  <SelectItem value="Enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createWorkspace}>Create Onboarding</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
