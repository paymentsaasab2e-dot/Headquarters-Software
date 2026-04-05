"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertTriangle,
  Download,
  HeartPulse,
  MoreHorizontal,
  ShieldCheck,
  Users,
} from "lucide-react";

import type { CustomerHealthAccount } from "@/lib/mock/control-room-ops-data";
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

export default function CustomerHealthPage() {
  const router = useRouter();
  const { state, updateCustomerHealthAccount } = useControlRoomStore();
  const accounts = state.customerHealthAccounts;
  const [healthFilter, setHealthFilter] = useState("ALL");
  const [paymentRiskFilter, setPaymentRiskFilter] = useState("ALL");
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  const selectedAccount =
    accounts.find((account) => account.id === selectedAccountId) ?? null;

  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const matchesHealth =
        healthFilter === "ALL" || account.health === healthFilter.toLowerCase();
      const matchesPaymentRisk =
        paymentRiskFilter === "ALL" ||
        account.paymentRisk === paymentRiskFilter.toLowerCase();

      return matchesHealth && matchesPaymentRisk;
    });
  }, [accounts, healthFilter, paymentRiskFilter]);

  const activeFiltersCount =
    (healthFilter !== "ALL" ? 1 : 0) + (paymentRiskFilter !== "ALL" ? 1 : 0);

  const healthyCount = accounts.filter((account) => account.health === "healthy").length;
  const riskCount = accounts.filter(
    (account) => account.health === "critical" || account.health === "at_risk"
  ).length;
  const averageAdoption = Math.round(
    accounts.reduce((sum, account) => sum + account.productAdoption, 0) /
      Math.max(accounts.length, 1)
  );

  const exportHealth = () => {
    downloadCsvFile(
      "customer-health.csv",
      [
        "Company",
        "CSM",
        "Plan",
        "Health",
        "Renewal Date",
        "Product Adoption",
        "Support Load",
        "Payment Risk",
        "Last Touchpoint",
      ],
      filteredAccounts.map((account) => [
        account.companyName,
        account.csm,
        account.plan,
        account.health,
        account.renewalDate,
        account.productAdoption,
        account.supportLoad,
        account.paymentRisk,
        account.lastTouchpoint,
      ])
    );
    toast.success("Customer health snapshot exported");
  };

  const columns: ColumnDef<CustomerHealthAccount>[] = [
    {
      accessorKey: "companyName",
      header: "Company",
    },
    {
      accessorKey: "csm",
      header: "CSM",
    },
    {
      accessorKey: "health",
      header: "Health",
      cell: ({ row }) => <StatusBadge status={row.original.health} className="w-fit" />,
    },
    {
      accessorKey: "productAdoption",
      header: "Adoption",
      cell: ({ row }) => `${row.original.productAdoption}%`,
    },
    {
      accessorKey: "supportLoad",
      header: "Support Load",
    },
    {
      accessorKey: "paymentRisk",
      header: "Payment Risk",
      cell: ({ row }) => <StatusBadge status={row.original.paymentRisk} className="w-fit" />,
    },
    {
      accessorKey: "renewalDate",
      header: "Renewal",
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const account = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open customer health actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedAccountId(account.id)}>
                View account
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/companies/${account.companyId}`)}>
                Open company
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  updateCustomerHealthAccount(account.id, (item) => ({
                    ...item,
                    health: item.health === "critical" ? "watch" : "healthy",
                    lastTouchpoint: "Success outreach plan updated",
                  }));
                  toast.success("Success plan updated", {
                    description: account.companyName,
                  });
                }}
              >
                Update success plan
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
        title="Customer Health"
        description="Track tenant adoption, support intensity, payment risk, and renewal posture from one success-focused control room surface."
        action={
          <Button variant="outline" onClick={exportHealth}>
            <Download className="mr-2 h-4 w-4" />
            Export Snapshot
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Healthy accounts" value={healthyCount} icon={<ShieldCheck className="h-4 w-4" />} description="Stable tenants" />
        <StatCard title="At-risk accounts" value={riskCount} icon={<AlertTriangle className="h-4 w-4" />} description="Needs intervention" />
        <StatCard title="Average adoption" value={`${averageAdoption}%`} icon={<HeartPulse className="h-4 w-4" />} description="Product engagement" />
        <StatCard title="Managed customers" value={accounts.length} icon={<Users className="h-4 w-4" />} description="Tracked accounts" />
      </div>

      <TableSection
        title="Customer portfolio"
        description="Customer health combines adoption, support burden, payment behavior, and renewal readiness into one operating view."
      >
        <DataTable
          columns={columns}
          data={filteredAccounts}
          searchPlaceholder="Search company, CSM, plan, payment risk, or last touchpoint..."
          activeFilterCount={activeFiltersCount}
          onResetFilters={() => {
            setHealthFilter("ALL");
            setPaymentRiskFilter("ALL");
          }}
          advancedFilters={
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Health</Label>
                <Select value={healthFilter} onValueChange={(value) => setHealthFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All health states" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All health states</SelectItem>
                    <SelectItem value="HEALTHY">Healthy</SelectItem>
                    <SelectItem value="WATCH">Watch</SelectItem>
                    <SelectItem value="AT_RISK">At risk</SelectItem>
                    <SelectItem value="CRITICAL">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">Payment Risk</Label>
                <Select value={paymentRiskFilter} onValueChange={(value) => setPaymentRiskFilter(value ?? "ALL")}>
                  <SelectTrigger>
                    <SelectValue placeholder="All payment risk levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All payment risk levels</SelectItem>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          }
          emptyTitle="No customer health accounts found"
          emptyDescription="Add accounts to the health board to monitor renewals, adoption, and intervention readiness."
        />
      </TableSection>

      <Sheet open={Boolean(selectedAccount)} onOpenChange={(open) => !open && setSelectedAccountId(null)}>
        <SheetContent className="w-full p-0 sm:max-w-xl">
          {selectedAccount ? (
            <div className="flex h-full flex-col">
              <SheetHeader className="border-b px-6 py-5 text-left">
                <SheetTitle>{selectedAccount.companyName}</SheetTitle>
                <SheetDescription>
                  {selectedAccount.plan} - managed by {selectedAccount.csm}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-6 px-6 py-5">
                <div className="grid gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2">
                  <div>
                    <div className="text-muted-foreground">Health</div>
                    <div className="mt-1">
                      <StatusBadge status={selectedAccount.health} className="w-fit" />
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Payment risk</div>
                    <div className="mt-1">
                      <StatusBadge status={selectedAccount.paymentRisk} className="w-fit" />
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Product adoption</div>
                    <div className="font-medium">{selectedAccount.productAdoption}%</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Support load</div>
                    <div className="font-medium">{selectedAccount.supportLoad} active issues</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Renewal date</div>
                    <div className="font-medium">{selectedAccount.renewalDate}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Last touchpoint</div>
                    <div className="font-medium">{selectedAccount.lastTouchpoint}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => router.push(`/companies/${selectedAccount.companyId}`)}>
                    Open company
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      toast.success("Health intervention logged", {
                        description: `${selectedAccount.companyName} has a new success touchpoint.`,
                      });
                    }}
                  >
                    Log touchpoint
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
