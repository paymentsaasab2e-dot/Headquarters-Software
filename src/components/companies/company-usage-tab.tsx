import { BarChart3, Users, Briefcase, FileSignature, Wallet, HardDrive, Cpu, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Note: In a real app these metrics would be fetched per company.
// Hardcoding visual representations based on typical SaaS usage.
export function CompanyUsageTab() {
    const metrics = [
        {
            title: "Employees Managed",
            value: "1,245",
            change: "+12",
            icon: <Users className="h-4 w-4 text-blue-500" />,
            colorClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400"
        },
        {
            title: "Jobs Created (YTD)",
            value: "48",
            change: "+3",
            icon: <Briefcase className="h-4 w-4 text-emerald-500" />,
            colorClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        },
        {
            title: "Candidates Processed",
            value: "3,892",
            change: "+450",
            icon: <FileSignature className="h-4 w-4 text-purple-500" />,
            colorClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400"
        },
        {
            title: "Payroll Runs",
            value: "24",
            change: "2/mo avg",
            icon: <Wallet className="h-4 w-4 text-amber-500" />,
            colorClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400"
        },
    ];

    const systemMetrics = [
        {
            title: "Storage Used",
            used: "45.2 GB",
            limit: "100 GB",
            percent: 45,
            icon: <HardDrive className="h-4 w-4 text-muted-foreground" />
        },
        {
            title: "API Calls (This Month)",
            used: "1.2M",
            limit: "5M",
            percent: 24,
            icon: <Cpu className="h-4 w-4 text-muted-foreground" />
        }
    ]

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between pt-2">
                <h3 className="text-lg font-medium flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    Platform Usage Metrics
                </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {metrics.map((metric, i) => (
                    <Card key={i}>
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between space-y-0 pb-2">
                                <p className="text-sm font-medium text-muted-foreground">
                                    {metric.title}
                                </p>
                                <div className={`p-2 rounded-md ${metric.colorClass}`}>
                                    {metric.icon}
                                </div>
                            </div>
                            <div className="flex items-baseline space-x-2 mt-2">
                                <h2 className="text-3xl font-bold tracking-tight">{metric.value}</h2>
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    {metric.change}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            System Limits
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {systemMetrics.map((sm, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2 font-medium">
                                        {sm.icon}
                                        {sm.title}
                                    </div>
                                    <span className="text-muted-foreground">
                                        <strong className="text-foreground">{sm.used}</strong> / {sm.limit}
                                    </span>
                                </div>
                                <div className="w-full bg-secondary rounded-full h-2">
                                    <div
                                        className="h-2 rounded-full bg-primary"
                                        style={{ width: `${sm.percent}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base text-primary">Need more capacity?</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            This workspace is approaching some of its data limits. Contact the account owner to discuss upgrading their tier or adding custom capacity addons.
                        </p>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">Email Account Owner</Button>
                            <Button size="sm">Manage Addons</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
