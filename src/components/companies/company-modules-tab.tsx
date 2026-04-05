"use client"

import { Check, Lock, ShieldAlert, Sparkles, X } from "lucide-react"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  BillingSheetView,
} from "@/components/companies/company-billing-sheet"
import { COMPANY_MODULE_LIBRARY } from "@/lib/mock/company-workspace-data"

interface CompanyModulesTabProps {
  plan: string
  activeModules: string[]
  onEnableModule: (moduleId: string) => void
  onDisableModule: (moduleId: string) => void
  onOpenBillingView: (view: BillingSheetView) => void
}

export function CompanyModulesTab({
  plan,
  activeModules,
  onEnableModule,
  onDisableModule,
  onOpenBillingView,
}: CompanyModulesTabProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Installed Modules</h3>
          <p className="text-sm text-muted-foreground">
            Control which tenant capabilities are active inside this workspace.
          </p>
        </div>
        <Badge variant="outline">{plan} plan coverage</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {COMPANY_MODULE_LIBRARY.map((module) => {
          const isActive = activeModules.includes(module.id)
          const isPlanEligible = module.includedIn.some(
            (allowedPlan) => allowedPlan === plan
          )

          return (
            <Card
              key={module.id}
              className={
                isActive
                  ? "flex flex-col border-primary/40 bg-primary/5"
                  : "flex flex-col"
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="text-base">{module.id}</CardTitle>
                  {isActive ? (
                    <Badge className="gap-1 bg-emerald-500 hover:bg-emerald-500">
                      <Check className="h-3 w-3" />
                      Enabled
                    </Badge>
                  ) : isPlanEligible ? (
                    <Badge variant="secondary" className="gap-1">
                      <X className="h-3 w-3" />
                      Disabled
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1">
                      <Lock className="h-3 w-3" />
                      Not in plan
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                <p className="min-h-[48px] text-sm text-muted-foreground">
                  {module.description}
                </p>

                {module.isCore ? (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      This is the base operational module for the tenant and cannot be disabled.
                    </span>
                  </div>
                ) : !isPlanEligible ? (
                  <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      Upgrade the plan or add module coverage before this feature can be enabled.
                    </span>
                  </div>
                ) : null}
              </CardContent>

              <CardFooter className="justify-end pt-0">
                {isActive ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={module.isCore}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => onDisableModule(module.id)}
                  >
                    Disable Module
                  </Button>
                ) : isPlanEligible ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => onEnableModule(module.id)}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Enable Module
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenBillingView("plan")}
                  >
                    Unlock in Billing
                  </Button>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
