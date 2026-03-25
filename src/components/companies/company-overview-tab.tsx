import { Building2, Mail, Phone, MapPin, Briefcase, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Company } from "@/lib/types/company";

interface CompanyOverviewTabProps {
    company: Company;
}

export function CompanyOverviewTab({ company }: CompanyOverviewTabProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <Card className="lg:col-span-2">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-muted-foreground" />
                        Company Profile
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <span className="text-sm text-muted-foreground">Company Name</span>
                            <p className="font-medium">{company.companyName}</p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm text-muted-foreground">Workspace URL</span>
                            <p className="font-medium text-primary hover:underline cursor-pointer">
                                {company.workspace}.saasa.app
                            </p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm text-muted-foreground pt-2 border-t mt-2 block">Industry</span>
                            <p className="font-medium flex items-center gap-2">
                                <Briefcase className="h-4 w-4 text-muted-foreground" />
                                {company.industry}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm text-muted-foreground pt-2 border-t mt-2 block">Company Size</span>
                            <p className="font-medium">{company.companySize} employees</p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm text-muted-foreground pt-2 border-t mt-2 block">Location</span>
                            <p className="font-medium flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                {company.country}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <span className="text-sm text-muted-foreground pt-2 border-t mt-2 block">Customer Since</span>
                            <p className="font-medium">
                                {new Date(company.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Primary Contact & Health Card */}
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Mail className="h-5 w-5 text-muted-foreground" />
                            Primary Contact
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="font-medium text-lg">{company.contactName}</p>
                            <p className="text-sm text-muted-foreground">Account Administrator</p>
                        </div>
                        <div className="space-y-2 pt-2 border-t">
                            <div className="flex items-center gap-3 text-sm">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <a href={`mailto:${company.contactEmail}`} className="hover:text-primary transition-colors">
                                    {company.contactEmail}
                                </a>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span>{company.contactPhone}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <Activity className="h-5 w-5 text-muted-foreground" />
                                Account Health
                            </span>
                            <span className={`text-2xl font-bold ${company.healthScore >= 80 ? 'text-emerald-500' :
                                    company.healthScore >= 50 ? 'text-amber-500' : 'text-destructive'
                                }`}>
                                {company.healthScore}
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="w-full bg-secondary rounded-full h-2.5 mb-2">
                            <div
                                className={`h-2.5 rounded-full ${company.healthScore >= 80 ? 'bg-emerald-500' :
                                        company.healthScore >= 50 ? 'bg-amber-500' : 'bg-destructive'
                                    }`}
                                style={{ width: `${company.healthScore}%` }}
                            ></div>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                            Based on usage, support tickets, and NPS context.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
