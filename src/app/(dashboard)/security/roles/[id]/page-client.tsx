"use client";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, Shield, CalendarDays, KeyRound, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { PermissionsMatrix } from "@/components/security/roles/matrix/permissions-matrix";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageNotFoundState } from "@/components/shared/page-state";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function RoleDetailPage() {
    const params = useParams();
    const router = useRouter();
    const roleId = params.id as string;
    const { hydrated, state } = useControlRoomStore();
    
    const role = useMemo(
        () => state.roles.find((item) => item.id === roleId || item.name === roleId),
        [roleId, state.roles]
    );

    if (!role) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Role not found"
                description="This permission definition does not exist in the current control-room dataset."
                onAction={() => router.push("/security/roles")}
                actionLabel="Back to Roles"
            />
        );
    }

    // Generate mock assigned users based on count
    const mockUsers = Array.from({ length: Math.min(role.usersCount, 15) }).map((_, i) => ({
        id: `u-${i}`,
        name: `User Assigne ${i + 1}`,
        email: `assignee${i+1}@domain.com`
    }));

    return (
        <div className="space-y-6 animate-in fade-in pb-10">
            <PageHeader
                title={`Role: ${role.name}`}
                description={role.description}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Structural Side */}
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-sm flex items-center gap-2"><KeyRound className="h-4 w-4"/> Core Properties</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4">
                            <div className="flex flex-col gap-1 text-sm">
                                <span className="text-muted-foreground text-xs uppercase tracking-wider">Operational Scope</span>
                                <div className="flex items-center gap-2 font-medium">
                                    {role.scope === "GLOBAL" ? <Shield className="h-4 w-4 text-emerald-600"/> : <Building2 className="h-4 w-4 text-blue-600"/>}
                                    {role.scope} Level
                                </div>
                            </div>
                            <div className="flex flex-col gap-1 text-sm">
                                <span className="text-muted-foreground text-xs uppercase tracking-wider">Status Indicator</span>
                                <Badge variant={role.status === "ACTIVE" ? "default" : "secondary"} className="w-max">
                                    {role.status}
                                </Badge>
                            </div>
                            <div className="flex flex-col gap-1 text-sm">
                                <span className="text-muted-foreground text-xs uppercase tracking-wider">Creation Imprint</span>
                                <div className="flex items-center gap-2 font-mono text-muted-foreground">
                                    <CalendarDays className="h-4 w-4" />
                                    {format(new Date(role.createdAt), "MMM d, yyyy HH:mm")}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-sm flex items-center justify-between">
                                <div className="flex items-center gap-2"><Users className="h-4 w-4"/> Assigned Users</div>
                                <Badge variant="outline">{role.usersCount}</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-3">
                            {mockUsers.length === 0 ? (
                                <p className="text-sm text-muted-foreground italic text-center py-4">No users assigned to this boundary.</p>
                            ) : (
                                <div className="space-y-3">
                                    {mockUsers.map(u => (
                                        <div key={u.id} className="flex items-center gap-3 text-sm">
                                            <Avatar className="h-8 w-8">
                                                <AvatarFallback className="text-[10px]">{u.name.substring(0, 2)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex flex-col leading-tight">
                                                <span className="font-medium">{u.name}</span>
                                                <span className="text-[10px] text-muted-foreground">{u.email}</span>
                                            </div>
                                        </div>
                                    ))}
                                    {role.usersCount > 15 && (
                                        <p className="text-xs text-muted-foreground italic text-center pt-2">...and {role.usersCount - 15} more</p>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Matrix Output */}
                <div className="lg:col-span-2">
                    <Card className="h-full flex flex-col">
                        <CardHeader className="border-b">
                            <CardTitle>Permissions Policy Map</CardTitle>
                            <CardDescription>
                                This matrix defines the absolute maximum operations a user possessing this role can execute against the upstream SAAS engines.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6 flex-1 bg-muted/10">
                             <PermissionsMatrix permissions={role.permissions} onChange={() => {}} disabled={true} />
                        </CardContent>
                    </Card>
                </div>

            </div>
        </div>
    );
}
