"use client"

import { useMemo, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  Ban,
  CheckCircle,
  Edit,
  Settings2,
  ShieldAlert,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { Company } from "@/lib/types/company"
import { SubInvoice, Subscription } from "@/lib/types/subscription"
import {
  buildCompanyAuditEntries,
  buildCompanySubscription,
  buildCompanyUsageMetrics,
  buildCompanyWorkspaceUsers,
  calculateSubscriptionAmount,
  getPlanCapacity,
} from "@/lib/mock/company-workspace-data"
import { CompanyWorkspaceUser } from "@/lib/types/company-workspace"
import { downloadTextFile } from "@/lib/file-download"

import { CompanyOverviewTab } from "@/components/companies/company-overview-tab"
import { CompanyUsersTab } from "@/components/companies/company-users-tab"
import { CompanyModulesTab } from "@/components/companies/company-modules-tab"
import { CompanySubscriptionTab } from "@/components/companies/company-subscription-tab"
import { CompanyUsageTab } from "@/components/companies/company-usage-tab"
import { CompanyAuditLogsTab } from "@/components/companies/company-audit-logs-tab"

import { CompanyHealthBadge } from "@/components/companies/components/company-health-badge"
import { SuspendCompanyModal } from "@/components/companies/modals/suspend-company-modal"
import { EditCompanyModal } from "@/components/companies/modals/edit-company-modal"
import { InviteCompanyUserModal } from "@/components/companies/modals/invite-company-user-modal"
import { EmailAccountOwnerModal } from "@/components/companies/modals/email-account-owner-modal"
import {
  BillingSheetView,
  CompanyBillingSheet,
} from "@/components/companies/company-billing-sheet"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { PageNotFoundState } from "@/components/shared/page-state"
import { mockPlans } from "@/lib/mock/plans-data"
import { useControlRoomStore } from "@/lib/control-room-store"

const companyTabs = [
  "overview",
  "users",
  "modules",
  "subscription",
  "usage",
  "logs",
] as const

type CompanyTab = (typeof companyTabs)[number]

function getValidTab(value: string | null): CompanyTab {
  return companyTabs.includes(value as CompanyTab)
    ? (value as CompanyTab)
    : "overview"
}

function buildInvoiceDocument(company: Company, subscription: Subscription, invoice: SubInvoice) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${invoice.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; color: #111827; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
    .badge { display: inline-block; padding: 6px 10px; border-radius: 999px; background: #eef2ff; color: #3730a3; font-size: 12px; font-weight: 700; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-bottom: 24px; }
    .card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th, td { text-align: left; border-bottom: 1px solid #e5e7eb; padding: 12px 8px; }
    th { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; }
    .total { font-size: 28px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="badge">SAASA Control Room Invoice</div>
      <h1>${invoice.invoiceNumber}</h1>
      <p>Issued for ${company.companyName} (${company.workspace}.saasa.app)</p>
    </div>
    <div>
      <p><strong>Status:</strong> ${invoice.status}</p>
      <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
      <p><strong>Plan:</strong> ${subscription.plan} (${subscription.billingCycle})</p>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <p><strong>Primary Contact</strong></p>
      <p>${company.contactName}</p>
      <p>${company.contactEmail}</p>
      <p>${company.contactPhone}</p>
    </div>
    <div class="card">
      <p><strong>Billing Summary</strong></p>
      <p>Subscription amount: $${subscription.amount.toLocaleString()}</p>
      <p>Users covered: ${subscription.usersLimit}</p>
      <p>Active add-ons: ${subscription.addOns.length > 0 ? subscription.addOns.join(", ") : "None"}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Status</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>${subscription.plan} platform coverage for ${company.companyName}</td>
        <td>${invoice.status}</td>
        <td>$${invoice.amount.toLocaleString()}</td>
      </tr>
    </tbody>
  </table>

  <div style="margin-top: 32px;">
    <p>Total Due</p>
    <p class="total">$${invoice.amount.toLocaleString()}</p>
  </div>
</body>
</html>`
}

export default function CompanyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const companyId = params.id as string
  const {
    hydrated,
    state,
    updateCompany,
    replaceCompanyWorkspaceSubscription,
    updateCompanyWorkspaceUsers,
    appendCompanyAuditLog,
  } = useControlRoomStore()

  const company = state.companies.find((item) => item.id === companyId)
  const subscription = state.companyWorkspaceSubscriptions[companyId]
  const users = state.companyWorkspaceUsers[companyId] ?? []
  const auditLogs = state.companyAuditLogs[companyId] ?? []

  if (!company || !subscription) {
    if (!hydrated) {
      return null
    }

    return (
      <PageNotFoundState
        title="Company not found"
        description="This tenant workspace does not exist in the current frontend dataset."
        onAction={() => router.push("/companies")}
        actionLabel="Back to Companies"
      />
    )
  }

  const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isBillingSheetOpen, setIsBillingSheetOpen] = useState(false)
  const [billingSheetView, setBillingSheetView] =
    useState<BillingSheetView>("overview")

  const activeTab = getValidTab(searchParams.get("tab"))
  const usage = useMemo(
    () => buildCompanyUsageMetrics(company, subscription),
    [company, subscription]
  )

  const setTab = (tab: CompanyTab) => {
    const params = new URLSearchParams(searchParams.toString())
    if (tab === "overview") {
      params.delete("tab")
    } else {
      params.set("tab", tab)
    }

    const query = params.toString()
    router.replace(query ? `/companies/${company.id}?${query}` : `/companies/${company.id}`)
  }

  const appendAuditLog = (
    action: string,
    module: string,
    user = "Control Room",
    ipAddress = "Internal"
  ) => {
    appendCompanyAuditLog(companyId, { user, action, module, ipAddress })
  }

  const updateCompanyStatus = (status: Company["subscriptionStatus"]) => {
    updateCompany(companyId, { subscriptionStatus: status })
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      status,
      autoRenew: status === "CANCELLED" ? false : subscription.autoRenew,
    })
  }

  const openBillingView = (view: BillingSheetView) => {
    setBillingSheetView(view)
    setIsBillingSheetOpen(true)
  }

  const handleSuspend = (id: string, reason: string) => {
    updateCompanyStatus("SUSPENDED")
    appendAuditLog(`Subscription suspended (${reason})`, "Subscriptions")
    toast.success("Tenant suspended", {
      description: `${company.companyName} has been moved to Suspended status.`,
    })
    setIsSuspendModalOpen(false)
  }

  const handleReactivate = () => {
    updateCompanyStatus("ACTIVE")
    appendAuditLog("Subscription reactivated", "Subscriptions")
    toast.success("Tenant reactivated", {
      description: `${company.companyName} is active again in the current frontend workspace.`,
    })
  }

  const handleCompanySave = (nextCompany: Company) => {
    updateCompany(companyId, nextCompany)
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      companyName: nextCompany.companyName,
      renewalDate: nextCompany.renewalDate,
      status: nextCompany.subscriptionStatus,
    })
    appendAuditLog("Company profile updated", "Tenant Governance")
    toast.success("Company updated", {
      description: `${nextCompany.companyName} details were saved in the local workspace state.`,
    })
  }

  const handleInviteUser = (user: CompanyWorkspaceUser) => {
    updateCompanyWorkspaceUsers(companyId, (current) => [user, ...current])
    updateCompany(companyId, (current) => ({ ...current, usersCount: current.usersCount + 1 }))
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      usersUsed: subscription.usersUsed + 1,
    })
    appendAuditLog(`User invited: ${user.name}`, "Users")
    toast.success("Invite prepared", {
      description: `${user.name} was added to the workspace access roster.`,
    })
  }

  const handleResendInvite = (user: CompanyWorkspaceUser) => {
    appendAuditLog(`Invite re-sent to ${user.name}`, "Users")
    toast.success("Invite re-sent", {
      description: `${user.email} has a refreshed invite in the frontend activity log.`,
    })
  }

  const handleSuspendUser = (user: CompanyWorkspaceUser) => {
    updateCompanyWorkspaceUsers(companyId, (current) =>
      current.map((item) =>
        item.id === user.id ? { ...item, status: "SUSPENDED" } : item
      )
    )
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      usersUsed: Math.max(subscription.usersUsed - 1, 0),
    })
    appendAuditLog(`User suspended: ${user.name}`, "Users")
    toast.success("User suspended", {
      description: `${user.name} was moved out of the active seat count.`,
    })
  }

  const handleReactivateUser = (user: CompanyWorkspaceUser) => {
    updateCompanyWorkspaceUsers(companyId, (current) =>
      current.map((item) =>
        item.id === user.id
          ? {
              ...item,
              status: "ACTIVE",
              lastLogin: item.lastLogin ?? new Date().toISOString(),
            }
          : item
      )
    )
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      usersUsed: subscription.usersUsed + 1,
    })
    appendAuditLog(`User reactivated: ${user.name}`, "Users")
    toast.success("User reactivated", {
      description: `${user.name} is back in the active workspace roster.`,
    })
  }

  const handleChangeUserRole = (
    user: CompanyWorkspaceUser,
    role: CompanyWorkspaceUser["role"]
  ) => {
    updateCompanyWorkspaceUsers(companyId, (current) =>
      current.map((item) => (item.id === user.id ? { ...item, role } : item))
    )
    appendAuditLog(`Role changed for ${user.name} to ${role}`, "Users")
    toast.success("Role updated", {
      description: `${user.name} is now assigned the ${role.replace("_", " ")} role.`,
    })
  }

  const handleEnableModule = (moduleId: string) => {
    if (company.activeModules.includes(moduleId)) {
      return
    }

    updateCompany(companyId, (current) => ({
      ...current,
      activeModules: [...current.activeModules, moduleId],
    }))
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      modules: Array.from(new Set([...subscription.modules, moduleId])),
    })
    appendAuditLog(`Module enabled: ${moduleId}`, "Modules")
    toast.success("Module enabled", {
      description: `${moduleId} is now active for ${company.companyName}.`,
    })
  }

  const handleDisableModule = (moduleId: string) => {
    updateCompany(companyId, (current) => ({
      ...current,
      activeModules: current.activeModules.filter((item) => item !== moduleId),
    }))
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      modules: subscription.modules.filter((item) => item !== moduleId),
    })
    appendAuditLog(`Module disabled: ${moduleId}`, "Modules")
    toast.success("Module disabled", {
      description: `${moduleId} has been removed from the active module set.`,
    })
  }

  const handleChangePlan = (
    planName: string,
    billingCycle: Subscription["billingCycle"]
  ) => {
    const nextCapacity = getPlanCapacity(planName)
    const nextAddOns = subscription.addOns.filter((addOn) =>
      (mockPlans.find((plan) => plan.name === planName)?.addOns ?? []).some(
        (planAddOn) => planAddOn.name === addOn
      )
    )
    const nextActiveModules = Array.from(
      new Set(
        company.activeModules.filter((module) =>
          nextCapacity.modules.includes(module)
        )
      )
    )

    if (!nextActiveModules.includes("Employee Management")) {
      nextActiveModules.unshift("Employee Management")
    }

    const nextUserLimit = Math.max(subscription.usersUsed, nextCapacity.usersLimit)
    const nextCommercials = calculateSubscriptionAmount(
      planName,
      billingCycle,
      nextUserLimit,
      nextAddOns
    )

    updateCompany(companyId, (current) => ({
      ...current,
      plan: planName,
      activeModules: nextActiveModules,
      subscriptionStatus:
        current.subscriptionStatus === "CANCELLED"
          ? "ACTIVE"
          : current.subscriptionStatus,
    }))
    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      plan: planName,
      billingCycle,
      usersLimit: nextUserLimit,
      storageLimit: nextCapacity.storageLimit,
      aiCreditsLimit: nextCapacity.aiCreditsLimit,
      whatsappLimit: nextCapacity.whatsappLimit,
      modules: nextActiveModules,
      addOns: nextAddOns,
      amount: nextCommercials.amount,
      mrr: nextCommercials.mrr,
      status: subscription.status === "CANCELLED" ? "ACTIVE" : subscription.status,
    })
    appendAuditLog(`Plan changed to ${planName} (${billingCycle})`, "Billing")
    toast.success("Plan updated", {
      description: `${company.companyName} now follows the ${planName} ${billingCycle.toLowerCase()} contract.`,
    })
  }

  const handleAddSeats = (seatCount: number) => {
    if (!seatCount || seatCount < 1) {
      return
    }

    const nextUsersLimit = subscription.usersLimit + seatCount
    const nextCommercials = calculateSubscriptionAmount(
      subscription.plan,
      subscription.billingCycle,
      nextUsersLimit,
      subscription.addOns
    )

    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      usersLimit: nextUsersLimit,
      amount: nextCommercials.amount,
      mrr: nextCommercials.mrr,
    })
    appendAuditLog(`Seat limit increased by ${seatCount}`, "Billing")
    toast.success("Seats added", {
      description: `${seatCount} additional seats were provisioned in the billing workspace.`,
    })
  }

  const handleUpdateAddOns = (addOns: string[]) => {
    const nextCommercials = calculateSubscriptionAmount(
      subscription.plan,
      subscription.billingCycle,
      subscription.usersLimit,
      addOns
    )

    replaceCompanyWorkspaceSubscription(companyId, {
      ...subscription,
      addOns,
      amount: nextCommercials.amount,
      mrr: nextCommercials.mrr,
    })
    appendAuditLog("Add-on coverage updated", "Billing")
    toast.success("Add-ons updated", {
      description: addOns.length > 0 ? addOns.join(", ") : "All add-ons were removed.",
    })
  }

  const handleToggleAutoRenew = (enabled: boolean) => {
    replaceCompanyWorkspaceSubscription(companyId, { ...subscription, autoRenew: enabled })
    appendAuditLog(
      `Auto renew ${enabled ? "enabled" : "disabled"}`,
      "Billing"
    )
    toast.success("Billing preference updated", {
      description: `Auto renew is now ${enabled ? "enabled" : "disabled"} for this tenant.`,
    })
  }

  const handleDownloadInvoice = (invoice: SubInvoice) => {
    const document = buildInvoiceDocument(company, subscription, invoice)
    downloadTextFile(
      `${invoice.invoiceNumber.toLowerCase()}.html`,
      document,
      "text/html;charset=utf-8"
    )
    appendAuditLog(`Invoice downloaded: ${invoice.invoiceNumber}`, "Billing")
    toast.success("Invoice downloaded", {
      description: `${invoice.invoiceNumber} was exported as a printable HTML invoice.`,
    })
  }

  const handleCancelSubscription = () => {
    updateCompanyStatus("CANCELLED")
    appendAuditLog("Subscription cancelled by platform operator", "Subscriptions")
    toast.success("Subscription cancelled", {
      description: `${company.companyName} is now marked as Cancelled in the frontend state.`,
    })
  }

  return (
    <div className="flex h-full flex-col space-y-6 lg:pr-4">
      <div className="flex flex-col gap-4">
        <Button
          variant="ghost"
          className="mb-2 h-auto w-fit p-0 transition-colors hover:bg-transparent hover:text-primary"
          onClick={() => router.push("/companies")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Companies
        </Button>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-2xl font-bold text-primary shadow-sm">
              {company.companyName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="flex items-center gap-3 text-3xl font-bold tracking-tight text-foreground">
                {company.companyName}
                <CompanyHealthBadge score={company.healthScore} />
                {company.subscriptionStatus === "SUSPENDED" && (
                  <Badge
                    variant="destructive"
                    className="flex animate-pulse items-center gap-1.5 border-red-900/50 shadow-md"
                  >
                    <Ban className="h-3 w-3" /> Suspended
                  </Badge>
                )}
              </h1>
              <p className="mt-1 text-sm font-medium text-muted-foreground">
                <a
                  href={`https://${company.workspace}.saasa.app`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  {company.workspace}.saasa.app
                </a>
                <span className="mx-2 text-border">•</span>
                Customer since {new Date(company.createdAt).getFullYear()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setIsEditModalOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={() => setTab("modules")}>
              <Settings2 className="mr-2 h-4 w-4" />
              Modules
            </Button>

            {company.subscriptionStatus === "SUSPENDED" ? (
              <Button
                className="bg-emerald-600 text-white shadow-emerald-900/20 hover:bg-emerald-700"
                onClick={handleReactivate}
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Reactivate
              </Button>
            ) : (
              <Button
                variant="destructive"
                className="shadow-red-900/20"
                onClick={() => setIsSuspendModalOpen(true)}
              >
                <ShieldAlert className="mr-2 h-4 w-4" />
                Suspend
              </Button>
            )}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setTab(value as CompanyTab)} className="w-full">
        <TabsList className="h-auto w-full flex-wrap justify-start border border-border bg-muted/50 p-1 sm:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="modules">Modules</TabsTrigger>
          <TabsTrigger value="subscription">Subscription & Billing</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="logs">Activity Logs</TabsTrigger>
        </TabsList>

        <div className="mt-6">
          <TabsContent value="overview" className="m-0">
            <CompanyOverviewTab company={company} />
          </TabsContent>
          <TabsContent value="users" className="m-0">
            <CompanyUsersTab
              companyName={company.companyName}
              users={users}
              onInviteClick={() => setIsInviteModalOpen(true)}
              onResendInvite={handleResendInvite}
              onSuspendUser={handleSuspendUser}
              onReactivateUser={handleReactivateUser}
              onChangeRole={handleChangeUserRole}
            />
          </TabsContent>
          <TabsContent value="modules" className="m-0">
            <CompanyModulesTab
              plan={company.plan}
              activeModules={company.activeModules}
              onEnableModule={handleEnableModule}
              onDisableModule={handleDisableModule}
              onOpenBillingView={openBillingView}
            />
          </TabsContent>
          <TabsContent value="subscription" className="m-0">
            <CompanySubscriptionTab
              subscription={subscription}
              onOpenBillingView={openBillingView}
              onCancelSubscription={() => setIsCancelDialogOpen(true)}
              onDownloadInvoice={handleDownloadInvoice}
            />
          </TabsContent>
          <TabsContent value="usage" className="m-0">
            <CompanyUsageTab
              companyName={company.companyName}
              usage={usage}
              subscription={subscription}
              onEmailAccountOwner={() => setIsEmailModalOpen(true)}
              onOpenBillingView={openBillingView}
            />
          </TabsContent>
          <TabsContent value="logs" className="m-0">
            <CompanyAuditLogsTab logs={auditLogs} />
          </TabsContent>
        </div>
      </Tabs>

      <SuspendCompanyModal
        isOpen={isSuspendModalOpen}
        onClose={() => setIsSuspendModalOpen(false)}
        company={company}
        onSuspend={handleSuspend}
      />

      <EditCompanyModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        company={company}
        onSave={handleCompanySave}
      />

      <InviteCompanyUserModal
        open={isInviteModalOpen}
        onOpenChange={setIsInviteModalOpen}
        companyName={company.companyName}
        onInvite={handleInviteUser}
      />

      <EmailAccountOwnerModal
        open={isEmailModalOpen}
        onOpenChange={setIsEmailModalOpen}
        recipientName={company.contactName}
        recipientEmail={company.contactEmail}
        companyName={company.companyName}
        defaultContext={`Current usage stands at ${subscription.usersUsed}/${subscription.usersLimit} seats with ${subscription.addOns.length > 0 ? subscription.addOns.join(", ") : "no active add-ons"}.`}
        onSend={({ subject, message }) => {
          appendAuditLog(`Outreach queued: ${subject}`, "Support")
          toast.success("Owner outreach queued", {
            description: `Prepared a frontend-only email draft for ${company.contactEmail}.`,
          })
        }}
      />

      <ConfirmDialog
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        title="Cancel this subscription?"
        description="This marks the tenant as cancelled in the frontend workspace and disables auto-renew until the plan is reactivated."
        confirmLabel="Cancel Subscription"
        confirmVariant="destructive"
        onConfirm={handleCancelSubscription}
      />

      <CompanyBillingSheet
        open={isBillingSheetOpen}
        onOpenChange={setIsBillingSheetOpen}
        initialView={billingSheetView}
        companyName={company.companyName}
        subscription={subscription}
        onChangePlan={handleChangePlan}
        onAddSeats={handleAddSeats}
        onUpdateAddOns={handleUpdateAddOns}
        onToggleAutoRenew={handleToggleAutoRenew}
        onDownloadInvoice={handleDownloadInvoice}
      />
    </div>
  )
}
