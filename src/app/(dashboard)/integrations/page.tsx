"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  Activity,
  Link2,
  MoreHorizontal,
  PlugZap,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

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
import {
  integrationConnectors,
  type IntegrationConnector,
} from "@/lib/mock/control-room-ops-data";
import { downloadCsvFile } from "@/lib/file-download";

export default function IntegrationsPage() {
  const [connectors, setConnectors] =
    useState<IntegrationConnector[]>(integrationConnectors);
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedConnector, setSelectedConnector] =
    useState<IntegrationConnector | null>(null);

  const filteredConnectors = useMemo(() => {
    return connectors.filter((connector) => {
      const matchesCategory =
        categoryFilter === "ALL" || connector.category === categoryFilter;
      const matchesStatus =
        statusFilter === "ALL" || connector.status === statusFilter.toLowerCase();

      return matchesCategory && matchesStatus;
    });
  }, [categoryFilter, connectors, statusFilter]);

  const activeFiltersCount =
    (categoryFilter !== "ALL" ? 1 : 0) + (statusFilter !== "ALL" ? 1 : 0);

  const degradedCount = connectors.filter((item) => item.status === "degraded").length;
  const connectedCount = connectors.filter((item) => item.status === "connected").length;
  const tenantCoverage = connectors.reduce(
    (sum, connector) => sum + connector.tenantsConnected,
    0
  );

  const exportCatalog = () => {
    downloadCsvFile(
      "integration-catalog.csv",
      [
        "Connector",
        "Category",
        "Status",
        "Health",
        "Credential Owner",
        "Tenants Connected",
        "Last Sync",
      ],
      filteredConnectors.map((connector) => [
        connector.name,
        connector.category,
        connector.status,
        connector.syncHealth,
        connector.credentialOwner,
        connector.tenantsConnected,
        connector.lastSync,
      ])
    );
    toast.success("Integration catalog exported");
  };

  const columns: ColumnDef<IntegrationConnector>[] = [
    {
      accessorKey: "name",
      header: "Connector",
      cell: ({ row }) => {
        const connector = row.original;
        return (
          <div className="space-y-1">
            <div className="font-medium">{connector.name}</div>
            <div className="text-xs text-muted-foreground">
              {connector.category} · {connector.optionality}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.original.status} className="w-fit" />,
    },
    {
      accessorKey: "syncHealth",
      header: "Sync Health",
      cell: ({ row }) => <StatusBadge status={row.original.syncHealth} className="w-fit" />,
    },
    {
      accessorKey: "credentialOwner",
      header: "Credential Owner",
    },
    {
      accessorKey: "tenantsConnected",
      header: "Tenants",
    },
    {
      accessorKey: "lastSync",
      header: "Last Sync",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const connector = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open integration actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedConnector(connector)}>
                View connector
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setConnectors((current) =>
                    current.map((item) =>
                      item.id === connector.id
                        ? {
                            ...item,
                            lastSync: "Connectivity test completed just now",
                            syncHealth: "healthy",
                            status: item.status === "disabled" ? "configured" : item.status,
                          }
                        : item
                    )
                  );
                  toast.success("Connection test recorded", {
                    description: connector.name,
                  });
                }}
              >
                Test connection
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setConnectors((current) =>
                    current.map((item) =>
                      item.id === connector.id
                        ? {
                            ...item,
                            status:
                              item.status === "disabled" ? "configured" : "disabled",
                          }
                        : item
                    )
                  );
                  toast.success(
                    connector.status === "disabled"
                      ? "Connector re-enabled"
                      : "Connector disabled",
                    { description: connector.name }
                  );
                }}
              >
                {connector.status === "disabled" ? "Enable connector" : "Disable connector"}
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
        title="Integrations Center"
        description="Monitor connector coverage, sync health, credential ownership, and platform-side dependency readiness."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={exportCatalog}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Export Catalog
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Connected"
          value={connectedCount}
          icon={<PlugZap className="h-4 w-4" />}
          description="Live connectors"
        />
        <StatCard
          title="Degraded"
          value={degradedCount}
          icon={<Activity className="h-4 w-4" />}
          description="Requires intervention"
        />
        <StatCard
          title="Tenant coverage"
          value={tenantCoverage}
          icon={<Link2 className="h-4 w-4" />}
          description="Total tenant bindings"
        />
        <StatCard
          title="Credential model"
          value="Mixed"
          icon={<ShieldCheck className="h-4 w-4" />}
          description="HQ and tenant managed"
        />
      </div>

      <TableSection
        title="Connector catalog"
        description="Keep third-party dependencies operational and visible before backend credential orchestration is added."
      >
        <DataTable
          columns={columns}
          data={filteredConnectors}
          searchPlaceholder="Search connector, owner, category, or sync health..."
          activeFilterCount={activeFiltersCount}
          onResetFilters={() => {
            setCategoryFilter("ALL");
            setStatusFilter("ALL");
          }}
          advancedFilters={
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Category</Label>
                <Select
                  value={categoryFilter}
                  onValueChange={(value) => setCategoryFilter(value ?? "ALL")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All categories</SelectItem>
                    <SelectItem value="COMMUNICATION">Communication</SelectItem>
                    <SelectItem value="FINANCE">Finance</SelectItem>
                    <SelectItem value="ATTENDANCE">Attendance</SelectItem>
                    <SelectItem value="AUTH">Auth</SelectItem>
                    <SelectItem value="AI">AI</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
                    <SelectItem value="CONNECTED">Connected</SelectItem>
                    <SelectItem value="CONFIGURED">Configured</SelectItem>
                    <SelectItem value="DEGRADED">Degraded</SelectItem>
                    <SelectItem value="DISABLED">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          }
          emptyTitle="No connectors found"
          emptyDescription="Add or re-enable integrations to keep billing, messaging, payroll, and AI services visible in the control room."
        />
      </TableSection>

      <Sheet
        open={Boolean(selectedConnector)}
        onOpenChange={(open) => !open && setSelectedConnector(null)}
      >
        <SheetContent className="w-full p-0 sm:max-w-xl">
          {selectedConnector ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b px-6 py-5 text-left">
                <SheetTitle>{selectedConnector.name}</SheetTitle>
                <SheetDescription>
                  {selectedConnector.category} connector · {selectedConnector.optionality} dependency
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-6 py-5">
                <div className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
                  <div>
                    <div className="text-muted-foreground">Status</div>
                    <div className="mt-1">
                      <StatusBadge status={selectedConnector.status} className="w-fit" />
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Sync health</div>
                    <div className="mt-1">
                      <StatusBadge status={selectedConnector.syncHealth} className="w-fit" />
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Credential owner</div>
                    <div className="font-medium">{selectedConnector.credentialOwner}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Connected tenants</div>
                    <div className="font-medium">{selectedConnector.tenantsConnected}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Last sync check</div>
                    <div className="font-medium">{selectedConnector.lastSync}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Commercial tier</div>
                    <div className="font-medium capitalize">{selectedConnector.optionality}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => {
                      toast.success("Connector credentials rotated locally", {
                        description: selectedConnector.name,
                      });
                    }}
                  >
                    Rotate credentials
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      toast.success("Runbook opened", {
                        description: `${selectedConnector.name} operating guide is available in the frontend shell.`,
                      });
                    }}
                  >
                    View runbook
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
