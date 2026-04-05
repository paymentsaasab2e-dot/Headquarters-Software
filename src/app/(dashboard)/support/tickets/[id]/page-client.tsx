"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { toast } from "sonner";
import { ArrowLeft, Building2, CheckCircle, Clock, Key, Ticket as TicketIcon } from "lucide-react";

import { Priority, Status, Ticket } from "@/lib/types/ticket";
import { downloadTextFile } from "@/lib/file-download";
import { AssignAgentModal } from "@/components/support/tickets/modals/assign-agent-modal";
import { MessageThread } from "@/components/support/tickets/thread/message-thread";
import { PageHeader } from "@/components/layout/page-header";
import { PageNotFoundState } from "@/components/shared/page-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function TicketDetailPage() {
    const params = useParams();
    const router = useRouter();
    const ticketId = params.id as string;
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const { hydrated, state, updateTicket } = useControlRoomStore();
    const ticket = useMemo(
        () => state.tickets.find((item) => item.id === ticketId || item.ticketNumber === ticketId),
        [state.tickets, ticketId]
    );

    if (!ticket) {
        if (!hydrated) {
            return null;
        }

        return (
            <PageNotFoundState
                title="Ticket not found"
                description="This support ticket does not exist in the current frontend support queue."
                onAction={() => router.push("/support/tickets")}
                actionLabel="Back to Tickets"
            />
        );
    }

    const handleSendMessage = (message: string, isInternal: boolean, attachments: string[] = []) => {
        const newMessage = {
            id: `msg-${Date.now()}`,
            sender: "Super Admin",
            senderRole: "ADMIN" as const,
            message,
            attachments: attachments.length > 0 ? attachments : undefined,
            timestamp: new Date().toISOString(),
            isInternal,
        };

        const nextStatus = isInternal ? ticket.status : "WAITING_CUSTOMER";

        updateTicket(ticket.id, {
            ...ticket,
            status: nextStatus as Status,
            updatedAt: new Date().toISOString(),
            messages: [...ticket.messages, newMessage],
        });

        toast.success(
            isInternal ? "Internal note added" : "Reply sent to customer",
            {
                description: isInternal
                    ? "The note is visible only inside the support workspace."
                    : "Ticket status moved to Waiting Customer.",
            }
        );
    };

    const handleAssignAgent = (_agentId: string, agentName: string, note?: string) => {
        const assignmentMessage = {
            id: `sys-${Date.now()}`,
            sender: "System Auto-Responder",
            senderRole: "SYSTEM" as const,
            message: `Ticket reassigned to ${agentName}.${note ? ` Handover note: ${note}` : ""}`,
            timestamp: new Date().toISOString(),
            isInternal: true,
        };

        updateTicket(ticket.id, {
            ...ticket,
            assignedTo: agentName,
            updatedAt: new Date().toISOString(),
            messages: [...ticket.messages, assignmentMessage],
        });
    };

    const handleStatusChange = (status: Status) => {
        updateTicket(ticket.id, {
            ...ticket,
            status,
            updatedAt: new Date().toISOString(),
            messages: [
                ...ticket.messages,
                {
                    id: `sys-${Date.now()}`,
                    sender: "System",
                    senderRole: "SYSTEM",
                    message: `Status forcefully transitioned to ${status}.`,
                    timestamp: new Date().toISOString(),
                    isInternal: true,
                },
            ],
        });
        toast.info(`Ticket status updated to ${status}`);
    };

    const handlePriorityChange = (priority: Priority) => {
        updateTicket(ticket.id, { ...ticket, priority, updatedAt: new Date().toISOString() });
        toast.info(`Priority updated to ${priority}`);
    };

    return (
        <div className="space-y-6 animate-in fade-in h-[calc(100vh-8rem)] flex flex-col">
            <Button
                variant="ghost"
                className="w-fit p-0 h-auto hover:bg-transparent hover:text-primary"
                onClick={() => router.push("/support/tickets")}
            >
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Tickets
            </Button>

            <PageHeader
                title={`Ticket ${ticket.ticketNumber}`}
                description={ticket.subject}
                action={
                    ticket.status !== "CLOSED" && (
                        <Button
                            variant="outline"
                            className="border-emerald-500 text-emerald-600 hover:bg-emerald-50"
                            onClick={() => handleStatusChange("CLOSED")}
                        >
                            <CheckCircle className="h-4 w-4 mr-2" /> Mark as Closed
                        </Button>
                    )
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
                <div className="lg:col-span-1 space-y-6 overflow-y-auto pr-2">
                    <Card>
                        <CardHeader className="pb-3 border-b">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2">
                                <TicketIcon className="h-4 w-4" /> Operations Context
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4 text-sm">
                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Status</p>
                                <Select value={ticket.status} onValueChange={(value) => handleStatusChange(value as Status)}>
                                    <SelectTrigger className="h-8 text-xs font-semibold"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="OPEN">Open</SelectItem>
                                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                        <SelectItem value="WAITING_CUSTOMER">Waiting Customer</SelectItem>
                                        <SelectItem value="RESOLVED">Resolved</SelectItem>
                                        <SelectItem value="CLOSED">Closed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Priority</p>
                                <Select value={ticket.priority} onValueChange={(value) => handlePriorityChange(value as Priority)}>
                                    <SelectTrigger className="h-8 text-xs font-semibold"><SelectValue /></SelectTrigger>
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
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Building2 className="h-3 w-3" /> Target Tenant
                                </p>
                                <p className="font-medium">{ticket.companyName}</p>
                                <p className="text-xs font-mono text-muted-foreground">{ticket.companyId}</p>
                            </div>

                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Key className="h-3 w-3" /> System Module
                                </p>
                                <StatusBadge status={ticket.module.toLowerCase()} />
                            </div>

                            <Separator />

                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1">Assigned Support Agent</p>
                                <div className="flex items-center justify-between mt-1">
                                    <span className="font-medium">{ticket.assignedTo || "Unassigned Queue"}</span>
                                    <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => setIsAssignModalOpen(true)}>
                                        Reassign
                                    </Button>
                                </div>
                            </div>

                            <div>
                                <p className="text-muted-foreground text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> Activity Timeline
                                </p>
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
                                    {ticket.attachments.map((attachment) => (
                                        <button
                                            key={attachment}
                                            onClick={() => downloadTextFile(attachment, `Mock original attachment for ${attachment}`)}
                                            className="block text-xs text-blue-500 hover:underline"
                                        >
                                            {attachment}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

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
