"use client"

import {
  Activity,
  BarChart3,
  Briefcase,
  Cpu,
  FileSignature,
  HardDrive,
  Wallet,
  Users,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BillingSheetView } from "@/components/companies/company-billing-sheet"
import { CompanyUsageMetrics } from "@/lib/types/company-workspace"
import { Subscription } from "@/lib/types/subscription"

interface CompanyUsageTabProps {
  companyName: string
  usage: CompanyUsageMetrics
  subscription: Subscription
  onEmailAccountOwner: () => void
  onOpenBillingView: (view: BillingSheetView) => void
}

export function CompanyUsageTab({
  companyName,
  usage,
  subscription,
  onEmailAccountOwner,
  onOpenBillingView,
}: CompanyUsageTabProps) {
  const metrics = [
    {
      title: "Employees Managed",
      value: usage.employeesManaged.toLocaleString(),
      helper: `${usage.monthlyActiveUsers.toLocaleString()} monthly active`,
      icon: <Users className="h-4 w-4 text-blue-500" />,
      colorClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Jobs Created (YTD)",
      value: usage.jobsCreated.toLocaleString(),
      helper: usage.jobsCreated > 0 ? "Recruitment active" : "Recruitment not active",
      icon: <Briefcase className="h-4 w-4 text-emerald-500" />,
      colorClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Candidates Processed",
      value: usage.candidatesProcessed.toLocaleString(),
      helper: usage.candidatesProcessed > 0 ? "Applications routed" : "No candidate pipeline",
      icon: <FileSignature className="h-4 w-4 text-purple-500" />,
      colorClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    {
      title: "Payroll Runs",
      value: usage.payrollRuns.toLocaleString(),
      helper: usage.payrollRuns > 0 ? "Payroll workflow active" : "Payroll module not enabled",
      icon: <Wallet className="h-4 w-4 text-amber-500" />,
      colorClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ]

  const systemMetrics = [
    {
      title: "Storage Used",
      used: `${usage.storageUsed.toFixed(1)} GB`,
      limit: `${subscription.storageLimit} GB`,
      percent: Math.min((usage.storageUsed / subscription.storageLimit) * 100, 100),
      icon: <HardDrive className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: "AI Credits Used",
      used: subscription.aiCreditsUsed.toLocaleString(),
      limit: subscription.aiCreditsLimit.toLocaleString(),
      percent: Math.min(
        (subscription.aiCreditsUsed / subscription.aiCreditsLimit) * 100,
        100
      ),
      icon: <Cpu className="h-4 w-4 text-muted-foreground" />,
    },
    {
      title: "API Calls (This Month)",
      used: usage.apiCalls.toLocaleString(),
      limit: "2,000,000",
      percent: Math.min((usage.apiCalls / 2_000_000) * 100, 100),
      icon: <Activity className="h-4 w-4 text-muted-foreground" />,
    },
  ]

  const isNearAnyLimit = systemMetrics.some((metric) => metric.percent >= 75)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pt-2">
        <h3 className="flex items-center gap-2 text-lg font-medium">
          <BarChart3 className="h-5 w-5 text-primary" />
          Platform Usage Metrics
        </h3>
        <Badge variant="outline">
          Updated {new Date(usage.lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between pb-2">
                <p className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </p>
                <div className={`rounded-md p-2 ${metric.colorClass}`}>
                  {metric.icon}
                </div>
              </div>
              <div className="mt-2 space-y-1">
                <h2 className="text-3xl font-bold tracking-tight">{metric.value}</h2>
                <p className="text-xs text-muted-foreground">{metric.helper}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-muted-foreground" />
              System Limits
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {systemMetrics.map((metric) => (
              <div key={metric.title} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 font-medium">
                    {metric.icon}
                    {metric.title}
                  </div>
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{metric.used}</strong> / {metric.limit}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary">
                  <div
                    className={
                      metric.percent >= 85
                        ? "h-2 rounded-full bg-destructive"
                        : metric.percent >= 60
                          ? "h-2 rounded-full bg-amber-500"
                          : "h-2 rounded-full bg-primary"
                    }
                    style={{ width: `${metric.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className={isNearAnyLimit ? "border-primary/20 bg-primary/5" : ""}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-primary">Capacity Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              {isNearAnyLimit
                ? `${companyName} is approaching at least one contract threshold. Reach out to the account owner or expand add-on coverage before the next renewal window.`
                : `${companyName} is within healthy usage thresholds today. You can still review add-ons or commercial coverage from the billing workspace.`}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-primary/50 text-primary hover:bg-primary/10"
                onClick={onEmailAccountOwner}
              >
                Email Account Owner
              </Button>
              <Button size="sm" onClick={() => onOpenBillingView("addons")}>
                Manage Add-ons
              </Button>
              <Button size="sm" variant="outline" onClick={() => onOpenBillingView("overview")}>
                Open Billing Workspace
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
