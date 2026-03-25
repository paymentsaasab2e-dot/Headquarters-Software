"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plan } from "@/lib/types/plan";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { PlanBadgeComponent } from "./plan-badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PlanComparisonProps {
    isOpen: boolean;
    onClose: () => void;
    plans: Plan[];
}

const ALL_MODULES = ["Core HR", "Time & Attendance", "Recruitment", "Payroll", "LMS", "Performance", "Analytics", "Job Portal"];

export function PlanComparison({ isOpen, onClose, plans }: PlanComparisonProps) {
    const activePlans = plans.filter(p => p.status === "ACTIVE");

    const FeatureRow = ({ label, getValue }: { label: string, getValue: (p: Plan) => React.ReactNode }) => (
        <tr className="border-b last:border-b-0">
            <td className="py-3 px-4 text-sm font-medium text-muted-foreground bg-muted/30 sticky left-0 min-w-[160px]">{label}</td>
            {activePlans.map(plan => (
                <td key={plan.id} className="py-3 px-4 text-sm text-center min-w-[140px]">
                    {getValue(plan)}
                </td>
            ))}
        </tr>
    );

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-5xl p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle>Compare Plans</DialogTitle>
                    <DialogDescription>Side-by-side feature comparison across active plan tiers.</DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[75vh]">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b bg-muted/30">
                                    <th className="py-4 px-4 text-left font-semibold text-muted-foreground sticky left-0 bg-muted/30 min-w-[160px]">Feature</th>
                                    {activePlans.map(plan => (
                                        <th key={plan.id} className="py-4 px-4 text-center min-w-[140px]">
                                            <div className="flex flex-col items-center gap-1.5">
                                                <span className="font-bold text-base">{plan.name}</span>
                                                {plan.badge && <PlanBadgeComponent badge={plan.badge} />}
                                                <span className="text-muted-foreground font-mono text-xs">{plan.code}</span>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b bg-primary/5">
                                    <td colSpan={activePlans.length + 1} className="py-2 px-4 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Pricing</td>
                                </tr>
                                <FeatureRow label="Monthly Price" getValue={(p) => (
                                    <span className="font-semibold">{p.monthlyPrice === 0 ? "Free" : `$${p.monthlyPrice}/mo`}</span>
                                )} />
                                <FeatureRow label="Yearly Price" getValue={(p) => (
                                    <span className="font-semibold">{p.yearlyPrice === 0 ? "Free" : `$${p.yearlyPrice}/yr`}</span>
                                )} />
                                <FeatureRow label="Setup Fee" getValue={(p) => (
                                    <span className={p.setupFee > 0 ? "text-foreground" : "text-muted-foreground"}>
                                        {p.setupFee === 0 ? "—" : `$${p.setupFee}`}
                                    </span>
                                )} />

                                <tr className="border-b bg-primary/5">
                                    <td colSpan={activePlans.length + 1} className="py-2 px-4 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Limits</td>
                                </tr>
                                <FeatureRow label="Included Users" getValue={(p) => (
                                    <span className="font-medium">{p.includedUsers.toLocaleString()}</span>
                                )} />
                                <FeatureRow label="Storage" getValue={(p) => (
                                    <span className="font-medium">{p.storageLimit} GB</span>
                                )} />
                                <FeatureRow label="AI Credits" getValue={(p) => (
                                    <span className="font-medium">{p.aiCredits === 0 ? "—" : p.aiCredits.toLocaleString()}</span>
                                )} />
                                <FeatureRow label="WhatsApp Messages" getValue={(p) => (
                                    <span className="font-medium">{p.whatsappCredits === 0 ? "—" : p.whatsappCredits.toLocaleString()}</span>
                                )} />
                                <FeatureRow label="Trial Days" getValue={(p) => (
                                    <span>{p.trialDays === 0 ? "No trial" : `${p.trialDays} days`}</span>
                                )} />

                                <tr className="border-b bg-primary/5">
                                    <td colSpan={activePlans.length + 1} className="py-2 px-4 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Modules</td>
                                </tr>
                                {ALL_MODULES.map(mod => (
                                    <FeatureRow key={mod} label={mod} getValue={(p) => {
                                        const included = p.modulesIncluded.includes(mod);
                                        return included ? (
                                            <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                                        ) : (
                                            <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                                        );
                                    }} />
                                ))}

                                <tr className="border-b bg-primary/5">
                                    <td colSpan={activePlans.length + 1} className="py-2 px-4 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Status</td>
                                </tr>
                                <FeatureRow label="Active Subscriptions" getValue={(p) => (
                                    <Badge variant="secondary">{p.activeSubscriptions}</Badge>
                                )} />
                                <FeatureRow label="Version" getValue={(p) => (
                                    <Badge variant="outline" className="font-mono text-[10px]">v{p.version}</Badge>
                                )} />
                            </tbody>
                        </table>
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
