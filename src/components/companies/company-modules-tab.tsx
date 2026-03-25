import { Check, X, ShieldAlert, Sparkles } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CompanyModulesTabProps {
    activeModules: string[];
}

const ALL_MODULES = [
    { id: "Recruitment", description: "ATS, job postings, candidate tracking." },
    { id: "Employee Management", description: "Core HR, profiles, org charts." },
    { id: "Payroll", description: "Compensation, taxes, direct deposit." },
    { id: "Job Portal", description: "External facing career site for applicants." },
    { id: "LMS", description: "Learning Management System & courses." },
    { id: "Analytics", description: "Advanced reporting and HR dashboards." },
];

export function CompanyModulesTab({ activeModules }: CompanyModulesTabProps) {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Installed Modules</h3>
                    <p className="text-sm text-muted-foreground">
                        Manage features accessible to this workspace.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ALL_MODULES.map((module) => {
                    const isActive = activeModules.includes(module.id);
                    const isCore = module.id === "Employee Management"; // Example logic to enforce core module

                    return (
                        <Card key={module.id} className={`flex flex-col ${isActive ? 'border-primary/50 bg-primary/5 shadow-sm' : 'opacity-80'}`}>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-md flex items-center gap-2">
                                        {module.id}
                                    </CardTitle>
                                    {isActive ? (
                                        <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600 gap-1">
                                            <Check className="h-3 w-3" /> Enabled
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary" className="gap-1">
                                            <X className="h-3 w-3" /> Disabled
                                        </Badge>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-4">
                                <p className="text-sm text-muted-foreground min-h-[40px]">
                                    {module.description}
                                </p>
                                {isActive && isCore && (
                                    <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-2 rounded border border-amber-200 dark:border-amber-900/50">
                                        <ShieldAlert className="h-4 w-4 shrink-0" />
                                        <span>Core operational module. Cannot be disabled directly.</span>
                                    </div>
                                )}
                            </CardContent>
                            <CardFooter className="pt-0 justify-end">
                                {isActive ? (
                                    <Button variant="outline" size="sm" disabled={isCore} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                        Disable Module
                                    </Button>
                                ) : (
                                    <Button variant="outline" size="sm" className="gap-2">
                                        <Sparkles className="h-3.5 w-3.5 text-primary" /> Enable Module
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
