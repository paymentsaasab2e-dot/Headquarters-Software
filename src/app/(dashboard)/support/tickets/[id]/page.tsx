"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ticketsData } from "@/lib/mock/tickets-data";
import { Ticket, Status, Priority } from "@/lib/types/ticket";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Clock, Building2, Ticket as TicketIcon, Key, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { MessageThread } from "@/components/support/tickets/thread/message-thread";
import { AssignAgentModal } from "@/components/support/tickets/modals/assign-agent-modal";

export default function TicketDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [ticket, setTicket] = useState<Ticket | undefined>(
        ticketsData.find(t => t.id === params.id || t.ticketNumber === params.id)
    );
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

    if (!ticket) {
        return <div className="p-8 text-center text-muted-foreground">Ticket mapping not found. Invalid ID.</div>;
    }

    const handleSendMessage = (msg: string, isInternal: boolean) => {
        const newMessage = {
            id: `msg-${Date.now()}`,
            sender: "Super Admin", // Assuming we are acting as the logged-in admin
            senderRole: "ADMIN" as const,
            message: msg,
            timestamp: new Date().toISOString(),
            isInternal
        };

        const newStatus = isInternal ? ticket.status : "WAITING_CUSTOMER";

        setTicket({
            ...ticket,
            status: newStatus as Status,
            updatedAt: new Date().toISOString(),
            messages: [...ticket.messages, newMessage]
        });

        toast.success(isInternal ? "Internal note added." : "Reply sent to customer. Status -> Waiting Customer");
    };

    const handleAssignAgent = (id: string, agentName: string, note?: string) => {
        const assignmentMessage = {
             id: `sys-${Date.now()}`,
             sender: "System Auto-Responder",
             senderRole: "SYSTEM" as const,
             message: `Ticket reassigned to ${agentName}. ${note ? `Handover note: ${note}` : ''}`,
             timestamp: new Date().toISOString(),
             isInternal: true
        };

        setTicket({
            ...ticket,
            assignedTo: agentName,
            updatedAt: new Date().toISOString(),
            messages: [...ticket.messages, assignmentMessage]
        });
    };

    const handleStatusChange = (newStatus: Status) => {
        setTicket({
            ...ticket,
            status: newStatus,
            updatedAt: new Date().toISOString(),
            messages: [...ticket.messages, {
                id: `sys-${Date.now()}`,
                sender: "System",
                senderRole: "SYSTEM" as const,
                message: `Status forcefully transitioned to ${newStatus}`,
                timestamp: new Date().toISOString(),
                isInternal: true
            }]
        });
        toast.info(`Ticket status updated to ${newStatus}`);
    };

    const handlePriorityChange = (newPriority: Priority) => {
        setTicket({ ...ticket, priority: newPriority, updatedAt: new Date().toISOString() });
        toast.info(`Priority escalated to ${newPriority}`);
    };

    const getPriorityTheme = (p: Priority) => {
        switch (p) {
            case "CRITICAL": return "bg-destructive text-destructive-foreground hover:bg-destructive";
            case "HIGH": return "bg-orange-500 text-white hover:bg-orange-600";
            case "MEDIUM": return "bg-blue-500 text-white hover:bg-blue-600";
            default: return "bg-slate-500 text-white hover:bg-slate-600";
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in h-[calc(100vh-8rem)] flex flex-col">
            <PageHeader
                title={`Ticket ${ticket.ticketNumber}`}
                description={ticket.subject}
                action={
                    ticket.status !== "CLOSED" && (
                        <Button variant="outline" className="border-emerald-500 text-emerald-600 hover:bg-emerald-50" onClick={() => handleStatusChange("CLOSED")}>
                            <CheckCircle className="h-4 w-4 mr-2" /> Mark as Closed
                        </Button>
                    )
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
                {/* Left Panel: Ticket Details */}
                <div className="lg:col-span-1 space-y-6 overflow-y-auto pr-2">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <TicketIcon className="h-4 w-4" /> Operations Context
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4 text-sm">
                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Status Engine</p>
                                <Select value={ticket.status} onValueChange={(v) => handleStatusChange(v as Status)}>
                                    <SelectTrigger className="h-8 text-xs font-semibold">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="OPEN">Open</SelectItem>
                                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                        <SelectItem value="WAITING_CUSTOMER">Waiting on Customer</SelectItem>
                                        <SelectItem value="RESOLVED">Resolved</SelectItem>
                                        <SelectItem value="CLOSED">Closed (Archived)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Priority SLA</p>
                                <Select value={ticket.priority} onValueChange={(v) => handlePriorityChange(v as Priority)}>
                                    <SelectTrigger className={`h-8 text-xs font-bold ${getPriorityTheme(ticket.priority)}`}>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="LOW">Low</SelectItem>
                                        <SelectItem value="MEDIUM">Medium</SelectItem>
                                        <SelectItem value="HIGH">High</SelectItem>
                                        <SelectItem value="CRITICAL">Critical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Separator />

                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1 flex items-center gap-1"><Building2 className="h-3 w-3"/> Target Tenant</p>
                                <p className="font-medium">{ticket.companyName}</p>
                                <p className="text-xs font-mono text-muted-foreground">{ticket.companyId}</p>
                            </div>
                            
                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1 flex items-center gap-1"><Key className="h-3 w-3"/> System Module</p>
                                <Badge variant="secondary">{ticket.module}</Badge>
                            </div>

                            <Separator />

                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Assigned Support Agent</p>
                                <div className="flex items-center justify-between mt-1">
                                    <span className="font-medium">{ticket.assignedTo || "Unassigned Queue"}</span>
                                    <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => setIsAssignModalOpen(true)}>Reassign</Button>
                                </div>
                            </div>

                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1 flex items-center gap-1"><Clock className="h-3 w-3"/> Activity Timeline</p>
                                <div className="grid grid-cols-2 gap-2 mt-1">
                                    <div>
                                        <p className="text-[10px] text-muted-foreground">Created</p>
                                        <p className="font-mono text-xs">{format(new Date(ticket.createdAt), "MMM d, HH:mm")}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-muted-foreground">Last Updated</p>
                                        <p className="font-mono text-xs">{format(new Date(ticket.updatedAt), "MMM d, HH:mm")}</p>
                                    </div>
                                </div>
                            </div>

                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-sm font-semibold">Initial Report</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                             <p className="text-sm leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
                             {ticket.attachments && ticket.attachments.length > 0 && (
                                <div className="mt-4 pt-4 border-t space-y-2">
                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original Attachments</p>
                                    {ticket.attachments.map(att => (
                                        <p key={att} className="text-xs text-blue-500 hover:underline cursor-pointer flex items-center gap-1">
                                            {att}
                                        </p>
                                    ))}
                                </div>
                             )}
                        </CardContent>
                    </Card>
                </div>

                {/* Center Panel: Threaded Conversation */}
                <div className="lg:col-span-3 h-full min-h-0 pb-4">
                    <MessageThread messages={ticket.messages} onSendMessage={handleSendMessage} />
                </div>
            </div>

            <AssignAgentModal 
               ticket={ticket} 
               isOpen={isAssignModalOpen} 
               onClose={() => setIsAssignModalOpen(false)} 
               onAssign={handleAssignAgent} 
            />
        </div>
    );
}
