"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { Activity, ArrowLeft, Blocks, Building2, Edit, Settings, ToggleLeft, Users } from "lucide-react";

import { PlatformModule } from "@/lib/types/module";
import { EditModuleModal } from "@/components/platform/modules/modals/edit-module-modal";
import { PageNotFoundState } from "@/components/shared/page-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function ModuleDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const { hydrated, state, updateModule } = useControlRoomStore();
    const module = state.modules.find((item) => item.id === id);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isUsageOpen, setIsUsageOpen] = useState(false);
    const [usageSearch, setUsageSearch] = useState("");

    const moduleUsage = useMemo(
        () =>
            state.companies
                .filter(
                    (company) =>
                        company.activeModules.includes(module?.name ?? "") ||
                        company.activeModules.includes(module?.code ?? "")
                )
                .map((company) => ({
                    id: company.id,
                    companyName: company.companyName,
                    plan: company.plan,
                    status:
                        company.subscriptionStatus === "ACTIVE"
                            ? "active"
                            : company.subscriptionStatus === "TRIAL"
                                ? "trial"
                                : "watch",
                })),
        [module?.code, module?.name, state.companies]
    );

    const filteredUsage = useMemo(() => {
        return moduleUsage.filter((usage) =>
            `${usage.companyName} ${usage.plan} ${usage.status}`
                .toLowerCase()
                .includes(usageSearch.toLowerCase())
        );
    }, [moduleUsage, usageSearch]);

    if (!module) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Module not found"
                description="This module record is not available in the current platform catalog dataset."
                onAction={() => router.push("/platform/modules")}
                actionLabel="Back to Modules"
            />
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in">
            <Button
                variant="ghost"
                className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary"
                onClick={() => router.push("/platform/modules")}
            >
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Modules
            </Button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold tracking-tight">{module.name}</h1>
                        <StatusBadge status={module.status} />
                        <StatusBadge status={module.pricingType.toLowerCase()} />
                    </div>
                    <p className="text-muted-foreground mt-1 flex items-center gap-2">
                        <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">
                            {module.code}
                        </span>
                        <span>{module.category}</span>
                    </p>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setIsUsageOpen(true)}>
                        <Building2 className="h-4 w-4 mr-2" /> View Companies
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditOpen(true)}>
                        <Edit className="h-4 w-4 mr-2" /> Edit Module
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Blocks className="h-4 w-4" /> Module Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground">Description</p>
                                <p className="font-medium">{module.description}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Created Date</p>
                                <p className="font-medium">{format(new Date(module.createdAt), "MMMM dd, yyyy")}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Default Enabled</p>
                                <p className="font-medium">
                                    {module.defaultEnabled ? "Enabled for new tenants" : "Manual enablement required"}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground">Deployment Scope</p>
                                <p className="font-medium">Global platform catalog</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-base flex items-center gap-2">
                                        <Settings className="h-4 w-4" /> Feature Flags
                                    </CardTitle>
                                    <CardDescription>Capabilities bundled inside this module</CardDescription>
                                </div>
                                <span className="rounded-full border bg-muted/20 px-2.5 py-1 text-xs font-medium">
                                    {module.features?.length || 0} features
                                </span>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                            {!module.features || module.features.length === 0 ? (
                                <p className="text-sm text-muted-foreground italic">
                                    No specific feature flags defined for this module.
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {module.features.map((feature) => (
                                        <div key={feature} className="flex flex-col border rounded-md p-3 bg-muted/20 w-[calc(50%-0.5rem)] min-w-[220px]">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-medium text-sm">{feature}</span>
                                                <ToggleLeft className="h-4 w-4 text-emerald-500" />
                                            </div>
                                            <span className="text-xs text-muted-foreground font-mono">
                                                {module.code}_{feature.toUpperCase().replace(/\s+/g, "_")}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Activity className="h-4 w-4" /> Activity Log
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4 text-sm">
                            <div className="flex gap-3">
                                <div className="mt-1 h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                                <div>
                                    <p><span className="font-medium">Super Admin</span> updated the module configuration.</p>
                                    <p className="text-xs text-muted-foreground">Today at 10:42 AM</p>
                                </div>
                            </div>
                            {module.pricingType === "ENTERPRISE" && (
                                <div className="flex gap-3">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                                    <div>
                                        <p><span className="font-medium">System</span> confirmed this module remains enterprise-gated.</p>
                                        <p className="text-xs text-muted-foreground">Yesterday at 4:15 PM</p>
                                    </div>
                                </div>
                            )}
                            <div className="flex gap-3">
                                <div className="mt-1 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                <div>
                                    <p><span className="font-medium">System</span> created the module catalog record.</p>
                                    <p className="text-xs text-muted-foreground">
                                        {format(new Date(module.createdAt), "MMM dd, yyyy")}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Users className="h-4 w-4" /> Tenant Reach
                            </CardTitle>
                            <CardDescription>Companies currently impacted by this module</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Visible tenant count</span>
                                <span className="font-semibold">{moduleUsage.length}</span>
                            </div>
                            <div className="space-y-2">
                                {moduleUsage.slice(0, 4).map((usage) => (
                                    <div key={usage.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                                        <div>
                                            <p className="font-medium">{usage.companyName}</p>
                                            <p className="text-xs text-muted-foreground">{usage.plan}</p>
                                        </div>
                                        <StatusBadge status={usage.status.replace(/\s+/g, "_").toLowerCase()} />
                                    </div>
                                ))}
                            </div>
                            <Button variant="outline" className="w-full" onClick={() => setIsUsageOpen(true)}>
                                View full tenant drilldown
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Sheet open={isUsageOpen} onOpenChange={setIsUsageOpen}>
                <SheetContent side="right" className="w-full max-w-xl">
                    <SheetHeader>
                        <SheetTitle>{module.name} tenant drilldown</SheetTitle>
                        <SheetDescription>
                            Review which companies are currently assigned or actively using this module.
                        </SheetDescription>
                    </SheetHeader>
                    <div className="mt-6 space-y-4">
                        <Input
                            value={usageSearch}
                            onChange={(event) => setUsageSearch(event.target.value)}
                            placeholder="Search company, plan, or status..."
                        />
                        <ScrollArea className="h-[70vh] pr-4">
                            <div className="space-y-3">
                                {filteredUsage.length === 0 ? (
                                    <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                                        No companies match this drilldown search.
                                    </div>
                                ) : (
                                    filteredUsage.map((usage) => (
                                        <div key={usage.id} className="rounded-lg border p-4">
                                            <div className="flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="font-medium">{usage.companyName}</p>
                                                    <p className="text-sm text-muted-foreground">{usage.plan}</p>
                                                </div>
                                                <StatusBadge status={usage.status.replace(/\s+/g, "_").toLowerCase()} />
                                            </div>
                                            <Separator className="my-3" />
                                            <div className="text-xs text-muted-foreground">
                                                Module visibility is currently tracked at the platform catalog level in the frontend mock environment.
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                </SheetContent>
            </Sheet>

            <EditModuleModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                module={module}
                onSuccess={(updated) => {
                    updateModule(updated.id, updated);
                    setIsEditOpen(false);
                }}
            />
        </div>
    );
}
