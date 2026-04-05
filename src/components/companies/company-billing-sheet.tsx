"use client"

import { useEffect, useMemo, useState } from "react"
import {
  CreditCard,
  FileText,
  Layers3,
  PlusCircle,
  Receipt,
  Users,
} from "lucide-react"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmptyState } from "@/components/shared/empty-state"
import { StatusBadge } from "@/components/shared/status-badge"
import { getPlanCapacity, getPlanPricing } from "@/lib/mock/company-workspace-data"
import { mockPlans } from "@/lib/mock/plans-data"
import { Subscription, SubInvoice } from "@/lib/types/subscription"

export type BillingSheetView =
  | "overview"
  | "plan"
  | "seats"
  | "addons"
  | "invoices"

interface CompanyBillingSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialView: BillingSheetView
  companyName: string
  subscription: Subscription
  onChangePlan: (planName: string, billingCycle: Subscription["billingCycle"]) => void
  onAddSeats: (seatCount: number) => void
  onUpdateAddOns: (addOns: string[]) => void
  onToggleAutoRenew: (enabled: boolean) => void
  onDownloadInvoice: (invoice: SubInvoice) => void
}

export function CompanyBillingSheet({
  open,
  onOpenChange,
  initialView,
  companyName,
  subscription,
  onChangePlan,
  onAddSeats,
  onUpdateAddOns,
  onToggleAutoRenew,
  onDownloadInvoice,
}: CompanyBillingSheetProps) {
  const [view, setView] = useState<BillingSheetView>(initialView)
  const [selectedPlan, setSelectedPlan] = useState(subscription.plan)
  const [billingCycle, setBillingCycle] = useState(subscription.billingCycle)
  const [seatIncrement, setSeatIncrement] = useState("5")
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>(subscription.addOns)

  useEffect(() => {
    if (!open) {
      return
    }

    setView(initialView)
    setSelectedPlan(subscription.plan)
    setBillingCycle(subscription.billingCycle)
    setSeatIncrement("5")
    setSelectedAddOns(subscription.addOns)
  }, [initialView, open, subscription])

  const availableAddOns = useMemo(() => {
    const matchingPlan = mockPlans.find((plan) => plan.name === subscription.plan)
    return matchingPlan?.addOns ?? []
  }, [subscription.plan])

  const projectedPlan = getPlanCapacity(selectedPlan)
  const projectedAmount = getPlanPricing(selectedPlan, billingCycle)
  const projectedSeatLimit = subscription.usersLimit + Number(seatIncrement || 0)

  const toggleAddOn = (name: string) => {
    setSelectedAddOns((current) =>
      current.includes(name)
        ? current.filter((value) => value !== name)
        : [...current, name]
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-2xl">
        <SheetHeader className="border-b">
          <SheetTitle>Billing Workspace</SheetTitle>
          <SheetDescription>
            Manage plan coverage, seats, add-ons, and invoice visibility for {companyName}.
          </SheetDescription>
        </SheetHeader>

        <Tabs value={view} onValueChange={(value) => setView(value as BillingSheetView)} className="flex h-full flex-col">
          <div className="border-b px-4 py-3">
            <TabsList className="grid h-auto w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="plan">Plan</TabsTrigger>
              <TabsTrigger value="seats">Seats</TabsTrigger>
              <TabsTrigger value="addons">Add-ons</TabsTrigger>
              <TabsTrigger value="invoices">Invoices</TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <TabsContent value="overview" className="mt-0 space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Plan</p>
                      <h3 className="text-2xl font-semibold">{subscription.plan}</h3>
                    </div>
                    <StatusBadge status={subscription.status} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Billing Cycle
                      </p>
                      <p className="font-medium">{subscription.billingCycle}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Amount
                      </p>
                      <p className="font-medium">${subscription.amount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Seat Usage</p>
                      <h3 className="text-2xl font-semibold">
                        {subscription.usersUsed} / {subscription.usersLimit}
                      </h3>
                    </div>
                    <Users className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <Progress
                    value={(subscription.usersUsed / subscription.usersLimit) * 100}
                  />
                  <p className="text-sm text-muted-foreground">
                    {Math.max(subscription.usersLimit - subscription.usersUsed, 0)} seats available before the next limit action is required.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <p className="mt-1 font-medium">{subscription.paymentMethod ?? "Card on file"}</p>
                </div>
                <div className="rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">Next Renewal</p>
                  <p className="mt-1 font-medium">
                    {new Date(subscription.renewalDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">Auto Renew</p>
                  <div className="mt-2 flex items-center gap-3">
                    <Badge variant={subscription.autoRenew ? "default" : "outline"}>
                      {subscription.autoRenew ? "Enabled" : "Disabled"}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onToggleAutoRenew(!subscription.autoRenew)}
                    >
                      {subscription.autoRenew ? "Disable" : "Enable"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border p-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <h4 className="font-medium">Quick Actions</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setView("plan")}>
                    <Layers3 className="mr-2 h-4 w-4" />
                    Change Plan
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setView("seats")}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Seats
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setView("addons")}>
                    <Layers3 className="mr-2 h-4 w-4" />
                    Manage Add-ons
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setView("invoices")}>
                    <Receipt className="mr-2 h-4 w-4" />
                    Review Invoices
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="plan" className="mt-0 space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Plan</Label>
                  <Select
                    value={selectedPlan}
                    onValueChange={(value) => {
                      if (value) {
                        setSelectedPlan(value)
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {mockPlans
                        .filter((plan) => plan.status === "ACTIVE")
                        .map((plan) => (
                          <SelectItem key={plan.id} value={plan.name}>
                            {plan.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Billing Cycle</Label>
                  <Select
                    value={billingCycle}
                    onValueChange={(value) => {
                      if (value) {
                        setBillingCycle(value as Subscription["billingCycle"])
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MONTHLY">Monthly</SelectItem>
                      <SelectItem value="YEARLY">Yearly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Projected Price</p>
                    <p className="text-2xl font-semibold">${projectedAmount.toLocaleString()}</p>
                  </div>
                  <Badge variant="outline">{billingCycle.toLowerCase()}</Badge>
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">User Limit</p>
                    <p className="font-medium">{projectedPlan.usersLimit}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Storage</p>
                    <p className="font-medium">{projectedPlan.storageLimit} GB</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">AI Credits</p>
                    <p className="font-medium">{projectedPlan.aiCreditsLimit}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Included Modules
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {projectedPlan.modules.map((module) => (
                      <Badge key={module} variant="secondary">
                        {module}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Button
                onClick={() => {
                  onChangePlan(selectedPlan, billingCycle)
                  onOpenChange(false)
                }}
              >
                Apply Plan Change
              </Button>
            </TabsContent>

            <TabsContent value="seats" className="mt-0 space-y-5">
              <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
                <div>
                  <p className="text-sm text-muted-foreground">Current Capacity</p>
                  <p className="text-2xl font-semibold">
                    {subscription.usersUsed} / {subscription.usersLimit} seats used
                  </p>
                </div>
                <Progress value={(subscription.usersUsed / subscription.usersLimit) * 100} />
                <div className="space-y-2">
                  <Label htmlFor="seat-increment">Add seats</Label>
                  <Input
                    id="seat-increment"
                    type="number"
                    min="1"
                    value={seatIncrement}
                    onChange={(event) => setSeatIncrement(event.target.value)}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  New limit after change: {projectedSeatLimit} seats.
                </p>
              </div>
              <Button
                onClick={() => {
                  onAddSeats(Number(seatIncrement || 0))
                  onOpenChange(false)
                }}
              >
                Apply Seat Increase
              </Button>
            </TabsContent>

            <TabsContent value="addons" className="mt-0 space-y-4">
              {availableAddOns.length === 0 ? (
                <EmptyState
                  title="No add-ons for this plan"
                  description="This subscription tier does not expose optional add-ons in the current frontend catalog."
                  icon={<Layers3 className="h-10 w-10" />}
                />
              ) : (
                <>
                  {availableAddOns.map((addOn) => (
                    <label
                      key={addOn.id}
                      className="flex items-start justify-between gap-4 rounded-xl border p-4 hover:bg-muted/20"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{addOn.name}</p>
                        <p className="text-sm text-muted-foreground">
                          ${addOn.price.toLocaleString()} {addOn.unit}
                        </p>
                      </div>
                      <Checkbox
                        checked={selectedAddOns.includes(addOn.name)}
                        onCheckedChange={() => toggleAddOn(addOn.name)}
                      />
                    </label>
                  ))}
                  <Button
                    onClick={() => {
                      onUpdateAddOns(selectedAddOns)
                      onOpenChange(false)
                    }}
                  >
                    Save Add-ons
                  </Button>
                </>
              )}
            </TabsContent>

            <TabsContent value="invoices" className="mt-0 space-y-4">
              {subscription.invoices.length === 0 ? (
                <EmptyState
                  title="No invoices yet"
                  description="This tenant does not have invoice history in the current frontend dataset."
                  icon={<FileText className="h-10 w-10" />}
                />
              ) : (
                subscription.invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between gap-4 rounded-xl border p-4"
                  >
                    <div>
                      <p className="font-medium">{invoice.invoiceNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        Due {new Date(invoice.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={invoice.status} />
                      <span className="font-medium">${invoice.amount.toLocaleString()}</span>
                      <Button variant="outline" size="sm" onClick={() => onDownloadInvoice(invoice)}>
                        Download
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
