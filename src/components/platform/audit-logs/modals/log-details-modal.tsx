"use client";

import { useState } from "react";
import { format } from "date-fns";
import { AuditLog } from "@/lib/types/audit-log";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ClipboardCopy, CheckCircle2, FileJson, ShieldAlert, MonitorPlay, Activity } from "lucide-react";

interface LogDetailsModalProps {
    log: AuditLog | null;
    isOpen: boolean;
    onClose: () => void;
}

export function LogDetailsModal({ log, isOpen, onClose }: LogDetailsModalProps) {
    const [copied, setCopied] = useState(false);

    if (!log) return null;

    const copyJson = () => {
        if (!log.metadata) return;
        navigator.clipboard.writeText(JSON.stringify(log.metadata, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={o => !o && onClose()}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[90vh] flex flex-col">
                <DialogHeader className="px-6 pt-6 pb-4 shrink-0 border-b relative">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${log.status === "SUCCESS" ? "bg-emerald-100 text-emerald-600" : "bg-destructive/10 text-destructive"}`}>
                            {log.status === "SUCCESS" ? <CheckCircle2 className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
                        </div>
                        <div>
                            <DialogTitle className="text-xl flex items-center gap-2">
                                Audit Log Details
                                <Badge variant={log.status === "SUCCESS" ? "default" : "destructive"}>{log.status}</Badge>
                            </DialogTitle>
                            <DialogDescription className="mt-1">
                                Event ID: <span className="font-mono">{log.id}</span>
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    <div className="space-y-8 py-6">
                        {/* Section 1: Basic Info */}
                        <section>
                            <h3 className="text-sm font-semibold flex items-center gap-2 mb-4 text-primary">
                                <Activity className="h-4 w-4" /> 1. Action & Identity
                            </h3>
                            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm bg-muted/20 p-4 rounded-lg border">
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Timestamp</p>
                                    <p className="font-medium">{format(new Date(log.timestamp), "PPpp")}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Action Engine</p>
                                    <p className="font-medium flex items-center gap-2">
                                        <Badge variant="outline">{log.module}</Badge>
                                        <Badge variant="secondary">{log.action}</Badge>
                                    </p>
                                </div>
                                <div className="col-span-2">
                                    <Separator className="my-1" />
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">User Identity</p>
                                    <p className="font-medium">{log.userName}</p>
                                    <p className="text-xs text-muted-foreground font-mono mt-0.5">{log.userId}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Permissions Level</p>
                                    <Badge variant="outline" className="font-mono text-[10px] mt-0.5">{log.role}</Badge>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">System Message</p>
                                    <p className="font-medium text-foreground">{log.message}</p>
                                </div>
                            </div>
                        </section>

                        {/* Section 2: Resource Info (If relevant) */}
                        <section>
                            <h3 className="text-sm font-semibold flex items-center gap-2 mb-4 text-primary">
                                <MonitorPlay className="h-4 w-4" /> 2. Resource Context
                            </h3>
                            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm p-4 rounded-lg border">
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Tenant Organization</p>
                                    <p className="font-medium">{log.companyName || "Global / System"}</p>
                                    {log.companyId && <p className="text-xs text-muted-foreground font-mono mt-0.5">{log.companyId}</p>}
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Affected Resource</p>
                                    <p className="font-medium">{log.resourceType || "None"}</p>
                                    {log.resourceId && <p className="text-xs text-muted-foreground font-mono mt-0.5">{log.resourceId}</p>}
                                </div>
                            </div>
                        </section>

                        {/* Section 3: Technical Trace */}
                        <section>
                            <h3 className="text-sm font-semibold flex items-center gap-2 mb-4 text-primary">
                                <ShieldAlert className="h-4 w-4" /> 3. Technical Trace
                            </h3>
                            <div className="text-sm p-4 rounded-lg border">
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Origin IP Address</p>
                                <p className="font-mono font-medium">{log.ipAddress}</p>
                            </div>
                        </section>

                        {/* Section 4: Metadata Viewer */}
                        <section>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold flex items-center gap-2 text-primary">
                                    <FileJson className="h-4 w-4" /> 4. JSON Payload Metadata
                                </h3>
                                {log.metadata && (
                                    <Button variant="outline" size="sm" onClick={copyJson} className="h-7 text-xs">
                                        {copied ? <CheckCircle2 className="h-3 w-3 mr-2" /> : <ClipboardCopy className="h-3 w-3 mr-2" />}
                                        {copied ? "Copied" : "Copy Payload"}
                                    </Button>
                                )}
                            </div>
                            
                            {!log.metadata || Object.keys(log.metadata).length === 0 ? (
                                <div className="text-sm text-muted-foreground italic p-4 rounded-lg bg-muted/20 border text-center">
                                    No additional metadata captured for this event.
                                </div>
                            ) : (
                                <div className="rounded-lg border bg-zinc-950 p-4 overflow-x-auto relative">
                                    <pre className="text-xs text-zinc-50 font-mono leading-relaxed">
                                        {JSON.stringify(log.metadata, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </section>
                    </div>
                </ScrollArea>
                
                <div className="px-6 py-4 border-t shrink-0 flex justify-end bg-muted/10">
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
