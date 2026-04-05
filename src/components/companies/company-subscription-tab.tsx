"use client"

import {
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Receipt,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/shared/status-badge"
import { Subscription, SubInvoice } from "@/lib/types/subscription"
import { BillingSheetView } from "@/components/companies/company-billing-sheet"

interface CompanySubscriptionTabProps {
  subscription: Subscription
  onOpenBillingView: (view: BillingSheetView) => void
  onCancelSubscription: () => void
  onDownloadInvoice: (invoice: SubInvoice) => void
}

export function CompanySubscriptionTab({
  subscription,
  onOpenBillingView,
  onCancelSubscription,
  onDownloadInvoice,
}: CompanySubscriptionTabProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl">Current Plan</CardTitle>
                <CardDescription>
                  Control the subscription tier, billing behavior, and commercial status.
                </CardDescription>
              </div>
              <StatusBadge status={subscription.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border bg-muted/20 p-4">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">Plan Tier</p>
                <h3 className="text-2xl font-bold text-primary">{subscription.plan}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Billed {subscription.billingCycle.toLowerCase()}
                </p>
              </div>
              <div className="text-right">
                <p className="mb-1 text-sm font-medium text-muted-foreground">Amount</p>
                <h3 className="text-2xl font-bold">
                  ${subscription.amount.toLocaleString()}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  per {subscription.billingCycle === "YEARLY" ? "year" : "month"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div>
                <p className="mb-1 text-sm text-muted-foreground">Start Date</p>
                <p className="font-medium">
                  {new Date(subscription.startDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="mb-1 text-sm text-muted-foreground">Renewal Date</p>
                <p className="font-medium">
                  {new Date(subscription.renewalDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="mb-1 text-sm text-muted-foreground">Users Limit</p>
                <p className="font-medium">{subscription.usersLimit.toLocaleString()}</p>
              </div>
              <div>
                <p className="mb-1 text-sm text-muted-foreground">Add-ons</p>
                <div className="flex flex-wrap gap-1">
                  {subscription.addOns.length > 0 ? (
                    subscription.addOns.map((addOn) => (
                      <Badge key={addOn} variant="secondary">
                        {addOn}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">None</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t pt-4">
              <Button onClick={() => onOpenBillingView("plan")}>Change Plan</Button>
              <Button variant="outline" onClick={() => onOpenBillingView("seats")}>
                Add More Seats
              </Button>
              <Button variant="outline" onClick={() => onOpenBillingView("addons")}>
                Manage Add-ons
              </Button>
              <Button
                variant="ghost"
                className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={onCancelSubscription}
              >
                Cancel Subscription
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Seat Usage</CardTitle>
            <CardDescription>
              Active workspace operators versus the current contract limit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold">{subscription.usersUsed.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground">
                / {subscription.usersLimit.toLocaleString()} seats
              </span>
            </div>

            <div className="h-3 w-full rounded-full bg-secondary">
              <div
                className={
                  (subscription.usersUsed / subscription.usersLimit) > 0.9
                    ? "h-3 rounded-full bg-destructive"
                    : (subscription.usersUsed / subscription.usersLimit) > 0.75
                      ? "h-3 rounded-full bg-amber-500"
                      : "h-3 rounded-full bg-primary"
                }
                style={{
                  width: `${Math.min(
                    (subscription.usersUsed / subscription.usersLimit) * 100,
                    100
                  )}%`,
                }}
              />
            </div>

            <div className="pt-2 text-sm text-muted-foreground">
              You have{" "}
              <span className="font-medium text-foreground">
                {(subscription.usersLimit - subscription.usersUsed).toLocaleString()}
              </span>{" "}
              seats remaining.
            </div>
            <Button variant="outline" className="mt-2 w-full" onClick={() => onOpenBillingView("seats")}>
              Add More Seats
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CreditCard className="h-5 w-5 text-muted-foreground" />
            Billing Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Payment Method</p>
              <div className="flex items-center gap-3 rounded-md border p-3">
                <div className="rounded bg-primary/10 p-2 text-primary">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium">{subscription.paymentMethod ?? "Card on file"}</p>
                  <p className="text-xs text-muted-foreground">
                    Last status: {subscription.lastPaymentStatus ?? "SUCCESS"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Outstanding Balance</p>
              <div className="flex items-center gap-3 rounded-md border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-900/30 dark:bg-amber-950/20">
                <div className="rounded bg-amber-100 p-2 text-amber-600 dark:bg-amber-900/50 dark:text-amber-500">
                  <Receipt className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                    {subscription.status === "PAST_DUE"
                      ? `$${subscription.amount.toLocaleString()}`
                      : "$0.00"}
                  </p>
                  <p className="text-xs text-amber-600/80 dark:text-amber-500/80">
                    {subscription.status === "PAST_DUE"
                      ? "Due immediately"
                      : "No balance due"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-end space-y-2">
              <Button
                variant="secondary"
                className="w-full gap-2"
                onClick={() => onOpenBillingView("overview")}
              >
                <ArrowUpRight className="h-4 w-4" />
                Open Billing Workspace
              </Button>
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => onOpenBillingView("invoices")}
              >
                <FileText className="h-4 w-4" />
                Review Invoices
              </Button>
            </div>
          </div>

          <div className="mt-8">
            <h4 className="mb-4 text-sm font-medium">Recent Invoices</h4>
            <div className="divide-y rounded-md border">
              {subscription.invoices.length === 0 ? (
                <div className="p-4 text-sm text-muted-foreground">
                  No invoices generated for this subscription yet.
                </div>
              ) : (
                subscription.invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="flex items-center justify-between p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="rounded-full bg-emerald-100 p-1.5 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-500">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{invoice.invoiceNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          Due {new Date(invoice.dueDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <StatusBadge status={invoice.status} />
                      <span className="text-sm font-medium">
                        ${invoice.amount.toLocaleString()}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onDownloadInvoice(invoice)}
                      >
                        <Download className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
