"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Ban, CheckCircle, Edit, Settings2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { mockCompanies } from "@/lib/mock/companies-data";
import { subscriptionsData } from "@/lib/mock/subscriptions-data";
import { Company } from "@/lib/types/company";
import { Subscription } from "@/lib/types/subscription";

import { CompanyOverviewTab } from "@/components/companies/company-overview-tab";
import { CompanyUsersTab } from "@/components/companies/company-users-tab";
import { CompanyModulesTab } from "@/components/companies/company-modules-tab";
import { CompanySubscriptionTab } from "@/components/companies/company-subscription-tab";
import { CompanyUsageTab } from "@/components/companies/company-usage-tab";
import { CompanyAuditLogsTab } from "@/components/companies/company-audit-logs-tab";

import { CompanyHealthBadge } from "@/components/companies/components/company-health-badge";
import { SuspendCompanyModal } from "@/components/companies/modals/suspend-company-modal";

export default function CompanyDetailPage() {
    const params = useParams();
    const router = useRouter();
    const companyId = params.id as string;

    const [company, setCompany] = useState<Company | undefined>(
        mockCompanies.find(c => c.id === companyId) || mockCompanies[0]
    );

    const subscription: Subscription = subscriptionsData.find((s: Subscription) => s.companyId === company?.id) || {
        id: "sub_1",
        companyId: company?.id || "unknown",
        companyName: company?.companyName || "Unnamed",
        plan: company?.plan || "Starter",
        modules: company?.activeModules || [],
        addOns: [],
        status: company?.subscriptionStatus || "ACTIVE",
        billingCycle: "MONTHLY",
        amount: 499,
        mrr: 499,
        usersLimit: Math.max(10, (company?.usersCount || 0) + 5),
        usersUsed: company?.usersCount || 1,
        storageLimit: 50,
        storageUsed: 0,
        aiCreditsLimit: 500,
        aiCreditsUsed: 0,
        whatsappLimit: 1000,
        whatsappUsed: 0,
        startDate: company?.createdAt || new Date().toISOString(),
        renewalDate: company?.renewalDate || new Date().toISOString(),
        autoRenew: true,
        invoices: [],
        activityLogs: [],
        createdAt: company?.createdAt || new Date().toISOString()
    };

    const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);

    if (!company) {
        return <div className="p-8 text-center text-muted-foreground">Tenant not found.</div>;
    }

    const handleSuspend = (id: string, reason: string, notes: string) => {
        setCompany({ ...company, subscriptionStatus: "SUSPENDED" });
        toast.success("Tenant Suspended", { description: `Reason: ${reason}` });
        setIsSuspendModalOpen(false);
    };

    const handleReactivate = () => {
        setCompany({ ...company, subscriptionStatus: "ACTIVE" });
        toast.success("Tenant Reactivated", { description: `${company.companyName} has been restored to Active status.`});
    };

    return (
        <div className="space-y-6 flex flex-col h-full animate-in fade-in zoom-in-95 duration-200 lg:pr-4">
            {/* Header Area */}
            <div className="flex flex-col gap-4">
                <Button variant="ghost" className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary transition-colors mb-2" onClick={() => router.push("/companies")}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Companies
                </Button>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 bg-primary/10 flex items-center justify-center rounded-xl text-primary font-bold text-2xl border border-primary/20 shadow-sm">
                            {company.companyName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                                {company.companyName}
                                <CompanyHealthBadge score={company.healthScore} />
                                {company.subscriptionStatus === "SUSPENDED" && (
                                    <Badge variant="destructive" className="animate-pulse shadow-md border-red-900/50 flex items-center gap-1.5">
                                        <Ban className="h-3 w-3" /> Suspended
                                    </Badge>
                                )}
                            </h1>
                            <p className="text-muted-foreground mt-1 text-sm font-medium">
                                <a href={`https://${company.workspace}.saasa.app`} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                                    {company.workspace}.saasa.app
                                </a>
                                <span className="mx-2 text-border">•</span> 
                                Customer since {new Date(company.createdAt).getFullYear()}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" onClick={() => toast.info("Edit modal triggered")}>
                            <Edit className="h-4 w-4 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" onClick={() => toast.info("Manage modules modal triggered")}>
                            <Settings2 className="h-4 w-4 mr-2" /> Modules
                        </Button>
                        
                        {company.subscriptionStatus === "SUSPENDED" ? (
                            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-900/20" onClick={handleReactivate}>
                                <CheckCircle className="h-4 w-4 mr-2" /> Reactivate
                            </Button>
                        ) : (
                            <Button variant="destructive" className="shadow-red-900/20" onClick={() => setIsSuspendModalOpen(true)}>
                                <ShieldAlert className="h-4 w-4 mr-2" /> Suspend
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="w-full mt-4">
                <TabsList className="bg-muted/50 p-1 border border-border w-full flex-wrap sm:w-auto h-auto justify-start">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Overview</TabsTrigger>
                    <TabsTrigger value="users" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Users</TabsTrigger>
                    <TabsTrigger value="modules" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Modules</TabsTrigger>
                    <TabsTrigger value="subscription" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Subscription & Billing</TabsTrigger>
                    <TabsTrigger value="usage" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Usage</TabsTrigger>
                    <TabsTrigger value="logs" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Activity Logs</TabsTrigger>
                </TabsList>

                <div className="mt-6 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    <TabsContent value="overview" className="m-0 border-none p-0 outline-none transition-all">
                        <CompanyOverviewTab company={company} />
                    </TabsContent>
                    <TabsContent value="users" className="m-0 border-none p-0 outline-none transition-all">
                        <CompanyUsersTab companyId={company.id} companyName={company.companyName} />
                    </TabsContent>
                    <TabsContent value="modules" className="m-0 border-none p-0 outline-none transition-all">
                        <CompanyModulesTab activeModules={company.activeModules} />
                    </TabsContent>
                    <TabsContent value="subscription" className="m-0 border-none p-0 outline-none transition-all">
                        <CompanySubscriptionTab subscription={subscription} />
                    </TabsContent>
                    <TabsContent value="usage" className="m-0 border-none p-0 outline-none transition-all">
                        <CompanyUsageTab />
                    </TabsContent>
                    <TabsContent value="logs" className="m-0 border-none p-0 outline-none transition-all">
                        <CompanyAuditLogsTab />
                    </TabsContent>
                </div>
            </Tabs>

            <SuspendCompanyModal 
                isOpen={isSuspendModalOpen} 
                onClose={() => setIsSuspendModalOpen(false)} 
                company={company} 
                onSuspend={handleSuspend} 
            />
        </div>
    );
}
