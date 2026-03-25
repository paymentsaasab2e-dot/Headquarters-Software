"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { PlatformModule } from "@/lib/types/module";
import { modulesData, mockModuleUsage } from "@/lib/mock/modules-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EditModuleModal } from "@/components/platform/modules/modals/edit-module-modal";
import {
    ArrowLeft, Edit, AlertTriangle, Blocks, ToggleLeft, Activity, Users, Settings
} from "lucide-react";

export default function ModuleDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [module, setModule] = useState<PlatformModule | undefined>(
        modulesData.find(m => m.id === id) || modulesData[0]
    );

    const [isEditOpen, setIsEditOpen] = useState(false);

    if (!module) return <div className="p-8 text-center text-muted-foreground">Module not found.</div>;

    const pt = module.pricingType;
    const ptVariant = pt === "CORE" ? "default" : pt === "ENTERPRISE" ? "destructive" : "secondary";

    const st = module.status;
    const stVariant = st === "ACTIVE" ? "default" : st === "DEPRECATED" ? "destructive" : "secondary";

    return (
        <div className="space-y-6 animate-in fade-in">
            {/* Back navigation */}
            <Button variant="ghost" className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary" onClick={() => router.push("/platform/modules")}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Modules
            </Button>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold tracking-tight">{module.name}</h1>
                        <Badge variant={stVariant} className="text-sm">{module.status}</Badge>
                        <Badge variant={ptVariant} className="text-sm">{module.pricingType}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1 flex items-center gap-2">
                        <span className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{module.code}</span>
                        · {module.category}
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setIsEditOpen(true)}>
                        <Edit className="h-4 w-4 mr-2" /> Edit Module
                    </Button>
                </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
                
                {/* LEFT COLUMN: Info & Features */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2"><Blocks className="h-4 w-4" /> Module Overview</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Description</p>
                                    <p className="font-medium">{module.description}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Created Date</p>
                                    <p className="font-medium">{format(new Date(module.createdAt), "MMMM dd, yyyy")}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Default Enabled</p>
                                    <div className="flex items-center gap-2">
                                        <Badge variant={module.defaultEnabled ? "outline" : "secondary"}>
                                            {module.defaultEnabled ? "YES" : "NO"}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {module.defaultEnabled ? "Auto-assigned to new tenants" : "Must be manually toggled or purchased"}
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-muted-foreground">Deployment Scope</p>
                                    <p className="font-medium">Global Multi-tenant</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-base flex items-center gap-2"><Settings className="h-4 w-4" /> Feature Flags</CardTitle>
                                    <CardDescription>Granular capabilities bundled in this module</CardDescription>
                                </div>
                                <Badge variant="secondary">{module.features?.length || 0} features</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                            {!module.features || module.features.length === 0 ? (
                                <p className="text-sm text-muted-foreground italic">No specific feature flags defined for this module.</p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {module.features.map((feature, idx) => (
                                        <div key={idx} className="flex flex-col border rounded-md p-3 bg-muted/20 w-[calc(50%-0.5rem)] min-w-[200px]">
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
                            <CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4" /> Activity Log</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <ScrollArea className="h-[200px]">
                                <div className="p-4 space-y-4">
                                    <div className="flex gap-3 text-sm">
                                        <div className="mt-0.5 h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                                        <div>
                                            <p><span className="font-medium">Super Admin</span> updated module configuration.</p>
                                            <p className="text-xs text-muted-foreground">Today at 10:42 AM</p>
                                        </div>
                                    </div>
                                    {module.pricingType === "ENTERPRISE" && (
                                        <div className="flex gap-3 text-sm">
                                            <div className="mt-0.5 h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                                            <div>
                                                <p><span className="font-medium">System</span> flagged module as restricted enterprise tier.</p>
                                                <p className="text-xs text-muted-foreground">Yesterday at 4:15 PM</p>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex gap-3 text-sm">
                                        <div className="mt-0.5 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                        <div>
                                            <p><span className="font-medium">System</span> created module record.</p>
                                            <p className="text-xs text-muted-foreground">{format(new Date(module.createdAt), "MMM dd, yyyy 'at' h:mm a")}</p>
                                        </div>
                                    </div>
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                </div>

                {/* RIGHT COLUMN: Usage Metrics */}
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4" /> Active Subscriptions</CardTitle>
                            <CardDescription>Companies currently utilizing this module</CardDescription>
                        </CardHeader>
                        <CardContent className="p-0">
                            {module.status === "INACTIVE" ? (
                                <div className="p-4 text-center">
                                    <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-2 opacity-80" />
                                    <p className="text-sm font-medium">Module Disabled</p>
                                    <p className="text-xs text-muted-foreground">This module is currently disabled and not active for any companies.</p>
                                </div>
                            ) : (
                                <ScrollArea className="h-[400px]">
                                    <div className="divide-y">
                                        {mockModuleUsage.map((usage) => (
                                            <div key={usage.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                                                <div>
                                                    <p className="font-medium text-sm">{usage.companyName}</p>
                                                    <p className="text-xs text-muted-foreground">Plan: {usage.plan}</p>
                                                </div>
                                                <Badge variant={usage.status === "Active" ? "default" : "secondary"} className="text-[10px]">
                                                    {usage.status}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            )}
                            {module.status !== "INACTIVE" && (
                                <div className="p-3 bg-muted/10 border-t text-center">
                                    <Button variant="link" className="text-xs h-auto p-0">View all 142 companies</Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <EditModuleModal
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                module={module}
                onSuccess={(updated) => setModule(updated)}
            />
        </div>
    );
}
