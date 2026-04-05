"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  TimerReset,
} from "lucide-react";

import type { ImplementationProject } from "@/lib/mock/control-room-ops-data";
import { useControlRoomStore } from "@/lib/control-room-store";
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

export default function ImplementationTrackerPage() {
  const { addImplementationProject, state, updateImplementationProject } =
    useControlRoomStore();
  const projects = state.implementationProjects;
  const [phaseFilter, setPhaseFilter] = useState("ALL");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [owner, setOwner] = useState("Implementation PMO");

  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? null;

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesPhase = phaseFilter === "ALL" || project.phase === phaseFilter;
      const matchesRisk = riskFilter === "ALL" || project.risk === riskFilter.toLowerCase();

      return matchesPhase && matchesRisk;
    });
  }, [phaseFilter, projects, riskFilter]);

  const activeFiltersCount =
    (phaseFilter !== "ALL" ? 1 : 0) + (riskFilter !== "ALL" ? 1 : 0);

  const blockedProjects = projects.filter((project) => project.status === "blocked").length;
  const completedProjects = projects.filter((project) => project.status === "completed").length;
  const averageProgress = Math.round(
    projects.reduce((sum, project) => sum + project.progress, 0) / Math.max(projects.length, 1)
  );

  const createProject = () => {
    if (!companyName.trim()) {
      toast.error("Enter a company name to create the delivery tracker.");
      return;
    }

    const project: ImplementationProject = {
      id: `impl-${Date.now()}`,
      companyId: `draft-${Date.now()}`,
      companyName: companyName.trim(),
      owner,
      phase: "FOUNDATION",
      status: "scheduled",
      progress: 5,
      nextMilestone: "Discovery kickoff",
      modules: ["Core HR"],
      risk: "low",
    };

    addImplementationProject(project);
    setCompanyName("");
    setOwner("Implementation PMO");
    setIsCreateOpen(false);
    toast.success("Implementation tracker created", {
      description: `${project.companyName} is now in the rollout pipeline.`,
    });
  };

  const columns: ColumnDef<ImplementationProject>[] = [
    {
      accessorKey: "companyName",
      header: "Company",
      cell: ({ row }) => {
        const project = row.original;
        return (
          <div className="space-y-1">
            <div className="font-medium">{project.companyName}</div>
            <div className="text-xs text-muted-foreground">{project.owner}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "phase",
      header: "Phase",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} className="w-fit" />,
    },
    {
      id: "progress",
      header: "Progress",
      cell: ({ row }) => {
        const project = row.original;

        return (
          <div className="min-w-[180px] space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{project.nextMilestone}</span>
              <span>{project.progress}%</span>
            </div>
            <Progress value={project.progress} className="h-2" />
          </div>
        );
      },
    },
    {
      accessorKey: "risk",
      header: "Risk",
      cell: ({ row }) => <StatusBadge status={row.original.risk} className="w-fit" />,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const project = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open delivery actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedProjectId(project.id)}>
                View rollout
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateImplementationProject(project.id, (item) => ({
                    ...item,
                    progress: Math.min(100, item.progress + 15),
                    status: item.progress + 15 >= 100 ? "completed" : "in_progress",
                  }));
                  toast.success("Delivery progress updated", {
                    description: project.companyName,
                  });
                }}
              >
                Advance milestone
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateImplementationProject(project.id, (item) => ({
                    ...item,
                    status: item.status === "blocked" ? "in_progress" : "blocked",
                    risk: item.status === "blocked" ? "medium" : "high",
                  }));
                  toast.success(
                    project.status === "blocked" ? "Project resumed" : "Project blocked",
                    { description: project.companyName }
                  );
                }}
              >
                {project.status === "blocked" ? "Resume project" : "Mark blocked"}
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
        title="Implementation Tracker"
        description="Monitor tenant rollout programs, delivery ownership, risk, and milestone progress from one operational board."
        action={
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Program
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Active programs" value={projects.length} icon={<TimerReset className="h-4 w-4" />} description="Tracked rollouts" />
        <StatCard title="Blocked" value={blockedProjects} icon={<AlertTriangle className="h-4 w-4" />} description="Needs coordination" />
        <StatCard title="Completed" value={completedProjects} icon={<CheckCircle2 className="h-4 w-4" />} description="Closed delivery motions" />
        <StatCard title="Average progress" value={`${averageProgress}%`} icon={<ShieldCheck className="h-4 w-4" />} description="Across tracked work" />
      </div>

      <TableSection
        title="Delivery programs"
        description="Keep rollout planning, migration work, enablement, and hypercare visible for platform leadership."
      >
        <DataTable
          columns={columns}
          data={filteredProjects}
          searchPlaceholder="Search company, owner, module, or milestone..."
          activeFilterCount={activeFiltersCount}
          onResetFilters={() => {
            setPhaseFilter("ALL");
            setRiskFilter("ALL");
          }}
          advancedFilters={
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Phase</Label>
                <Select value={phaseFilter} onValueChange={(value) => setPhaseFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All phases" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All phases</SelectItem>
                    <SelectItem value="FOUNDATION">Foundation</SelectItem>
                    <SelectItem value="MIGRATION">Migration</SelectItem>
                    <SelectItem value="AUTOMATION">Automation</SelectItem>
                    <SelectItem value="ENABLEMENT">Enablement</SelectItem>
                    <SelectItem value="HYPERCARE">Hypercare</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Risk</Label>
                <Select value={riskFilter} onValueChange={(value) => setRiskFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All risk levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All risk levels</SelectItem>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          }
          emptyTitle="No delivery programs yet"
          emptyDescription="Create a program to track rollout, migration, and launch ownership for a tenant."
        />
      </TableSection>

      <Sheet open={Boolean(selectedProject)} onOpenChange={(open) => !open && setSelectedProjectId(null)}>
        <SheetContent className="w-full p-0 sm:max-w-xl">
          {selectedProject ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b px-6 py-5 text-left">
                <SheetTitle>{selectedProject.companyName}</SheetTitle>
                <SheetDescription>
                  {selectedProject.phase.toLowerCase()} delivery - owned by {selectedProject.owner}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-6 py-5">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">Delivery health</div>
                      <div className="text-sm text-muted-foreground">
                        Next milestone: {selectedProject.nextMilestone}
                      </div>
                    </div>
                    <StatusBadge status={selectedProject.status} className="w-fit" />
                  </div>
                  <div className="mt-4">
                    <Progress value={selectedProject.progress} className="h-2" />
                    <div className="mt-2 text-sm text-muted-foreground">
                      {selectedProject.progress}% complete
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
                  <div>
                    <div className="text-muted-foreground">Risk profile</div>
                    <div className="mt-1">
                      <StatusBadge status={selectedProject.risk} className="w-fit" />
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Modules in scope</div>
                    <div className="mt-1 font-medium">{selectedProject.modules.join(", ")}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      updateImplementationProject(selectedProject.id, (item) => ({
                        ...item,
                        progress: Math.min(100, item.progress + 10),
                        status: item.progress + 10 >= 100 ? "completed" : "in_progress",
                      }));
                      toast.success("Progress checkpoint saved");
                    }}
                  >
                    Advance milestone
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      toast.success("Escalation note added", {
                        description: `${selectedProject.owner} was flagged for a delivery review.`,
                      });
                    }}
                  >
                    Escalate review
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
            <DialogTitle>Create implementation program</DialogTitle>
            <DialogDescription>
              Start a delivery tracker for a tenant rollout, migration, or post-go-live expansion.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="implementation-company">Company name</Label>
              <Input
                id="implementation-company"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                placeholder="Northwind Foods"
              />
            </div>
            <div className="space-y-2">
              <Label>Program owner</Label>
              <Select value={owner} onValueChange={(value) => setOwner(value ?? "Implementation PMO")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select owner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Implementation PMO">Implementation PMO</SelectItem>
                  <SelectItem value="Rohan Mehta">Rohan Mehta</SelectItem>
                  <SelectItem value="Mira Joshi">Mira Joshi</SelectItem>
                  <SelectItem value="Aman Verma">Aman Verma</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createProject}>Create Program</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
