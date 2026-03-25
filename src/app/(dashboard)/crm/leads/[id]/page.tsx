"use client";

import { use, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { ArrowLeft, Building2, UserCircle, Briefcase, Mail, Phone, MapPin, DollarSign, Calendar, Check, MoreHorizontal, Edit, CalendarClock, ArrowRightLeft, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { mockLeads } from "@/lib/mock/leads-data";
import { LeadActivityTimeline, ActivityItem } from "@/components/crm/leads/lead-activity-timeline";
import { FollowUpPanel } from "@/components/crm/leads/follow-up-panel";
import { Lead } from "@/lib/types/lead";
import { toast } from "sonner";

import { EditLeadModal } from "@/components/crm/leads/modals/edit-lead-modal";
import { FollowUpModal } from "@/components/crm/leads/modals/followup-modal";
import { ConvertCustomerModal } from "@/components/crm/leads/modals/convert-customer-modal";

const generateMockActivities = (leadName: string, owner: string): ActivityItem[] => [
    {
        id: "act-1",
        type: "note",
        title: "Initial Qualification",
        description: `${leadName} reached out via website form demonstrating strong interest in our platform.`,
        timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
        ownerName: owner
    },
    {
        id: "act-2",
        type: "email",
        title: "Introduction Email Sent",
        description: "Sent standard product overview and pricing guidelines.",
        timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
        ownerName: owner
    },
    {
        id: "act-3",
        type: "call",
        title: "Discovery Call",
        description: "Discussed requirement for custom integration with their existing ERP. They need it by next quarter.",
        timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
        ownerName: owner
    },
    {
        id: "act-4",
        type: "demo",
        title: "Product Demonstration",
        description: "Walked through the Employee Management and Payroll modules. Very positive feedback.",
        timestamp: new Date(Date.now() - 1 * 86400000).toISOString(),
        ownerName: owner
    }
];

const mockFollowUpHistory = [
    { id: "fh-1", date: new Date(Date.now() - 10 * 86400000).toISOString(), type: "CALL", status: "DONE", notes: "Initial reach out, left voicemail." },
    { id: "fh-2", date: new Date(Date.now() - 8 * 86400000).toISOString(), type: "EMAIL", status: "DONE", notes: "Sent follow-up email with pitch deck." },
    { id: "fh-3", date: new Date(Date.now() - 2 * 86400000).toISOString(), type: "DEMO", status: "DONE", notes: "Completed product demo successfully." },
    { id: "fh-4", date: new Date(Date.now() + 1 * 86400000).toISOString(), type: "MEETING", status: "PENDING", notes: "Upcoming pricing negotiation." },
];

const STAGES = [
    { id: "NEW", label: "New" },
    { id: "CONTACTED", label: "Contacted" },
    { id: "DEMO_SCHEDULED", label: "Demo" },
    { id: "PROPOSAL_SENT", label: "Proposal" },
    { id: "NEGOTIATION", label: "Negotiation" },
    { id: "CLOSED_WON", label: "Won" },
];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);

    const [lead, setLead] = useState<Lead | undefined>(mockLeads.find((l) => l.id === id));

    const [editOpen, setEditOpen] = useState(false);
    const [followUpOpen, setFollowUpOpen] = useState(false);
    const [convertOpen, setConvertOpen] = useState(false);

    if (!lead) {
        notFound();
    }

    const activities = generateMockActivities(lead.leadName, lead.owner);

    const currentStageIndex = STAGES.findIndex(s => s.id === lead.stage);
    const isLost = lead.stage === "CLOSED_LOST";

    const handleDelete = () => {
        toast.error("Lead deleted");
        router.push("/crm/leads");
    };

    return (
        <div className="space-y-6">
            {/* Header & ACTION BAR */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => router.push("/crm/leads")}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <PageHeader
                        title={lead.companyName}
                        description={`Lead managed by ${lead.owner} • Created on ${new Date(lead.createdAt).toLocaleDateString()}`}
                    />
                </div>
                
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setEditOpen(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Lead
                    </Button>
                    <Button variant="outline" onClick={() => setFollowUpOpen(true)}>
                        <CalendarClock className="h-4 w-4 mr-2" />
                        Schedule
                    </Button>
                    <Button onClick={() => setConvertOpen(true)}>
                        Convert
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            <Button variant="outline" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => toast.info("Redirecting to Deals...")}>
                                <ArrowRightLeft className="h-4 w-4 mr-2" />
                                Create Deal
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* STAGE PROGRESS BAR */}
            <Card>
                <CardContent className="pt-6 pb-6">
                    <div className="relative flex justify-between items-center w-full">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-muted rounded-full overflow-hidden">
                            {!isLost && currentStageIndex >= 0 && (
                                <div 
                                    className="h-full bg-primary transition-all duration-500" 
                                    style={{ width: `${(currentStageIndex / (STAGES.length - 1)) * 100}%` }}
                                />
                            )}
                        </div>
                        {isLost ? (
                            <div className="w-full text-center text-destructive font-medium border-destructive bg-destructive/10 py-2 rounded-md">
                                Lead Closed Lost
                            </div>
                        ) : (
                            STAGES.map((stage, index) => {
                                const isCompleted = index <= currentStageIndex;
                                const isCurrent = index === currentStageIndex;
                                return (
                                    <div key={stage.id} className="relative flex flex-col items-center gap-2">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-background transition-colors ${
                                            isCompleted ? "border-primary text-primary" : "border-muted text-muted-foreground"
                                        } ${isCurrent ? "ring-4 ring-primary/20 bg-primary/5" : ""}`}>
                                            {isCompleted ? <Check className="h-4 w-4" /> : <span className="text-xs">{index + 1}</span>}
                                        </div>
                                        <span className={`text-xs absolute -bottom-6 whitespace-nowrap font-medium ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                                            {stage.label}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 pt-4">

                {/* Left Column: Lead Details */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* Contact Card */}
                        <Card>
                            <CardHeader className="pb-4">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <UserCircle className="h-5 w-5 text-muted-foreground" />
                                    Primary Contact
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="text-xl font-bold">{lead.leadName}</h3>
                                    <Badge variant="secondary" className="mt-1">{lead.stage.replace("_", " ")}</Badge>
                                </div>
                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center gap-3 text-sm">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{lead.email}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span>{lead.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span>{lead.country}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Company/Deal Card */}
                        <Card>
                            <CardHeader className="pb-4">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Building2 className="h-5 w-5 text-muted-foreground" />
                                    Company & Deal Profile
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center text-sm border-b pb-2">
                                        <span className="text-muted-foreground">Industry</span>
                                        <span className="font-medium">{lead.industry}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b pb-2">
                                        <span className="text-muted-foreground flex items-center gap-2"><Briefcase className="h-4 w-4" /> Expected Users</span>
                                        <span className="font-medium">{lead.expectedUsers}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b pb-2">
                                        <span className="text-muted-foreground flex items-center gap-2"><DollarSign className="h-4 w-4" /> Est. Deal Value</span>
                                        <span className="font-medium text-emerald-600 dark:text-emerald-400">${lead.dealValue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground flex items-center gap-2"><Calendar className="h-4 w-4" /> Source</span>
                                        <span className="font-medium">{lead.leadSource}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Interested Modules */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Interested Modules</CardTitle>
                            <CardDescription>
                                SAASA platform features the client is evaluating
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {lead.interestedModules.map((module) => (
                                    <Badge key={module} variant="outline" className="px-3 py-1 bg-muted/40 text-sm font-medium">
                                        {module}
                                    </Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* FOLLOW-UP HISTORY */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Follow-up History</CardTitle>
                            <CardDescription>Previous interactions and scheduled next steps</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {mockFollowUpHistory.map((h, i) => (
                                    <div key={h.id} className="flex gap-4 items-start pb-4 border-b last:border-0 last:pb-0">
                                        <Badge variant={h.status === "DONE" ? "secondary" : "default"}>
                                            {h.status}
                                        </Badge>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <p className="font-medium text-sm">{h.type}</p>
                                                <span className="text-xs text-muted-foreground">{new Date(h.date).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">{h.notes}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Activity and Follow-ups */}
                <div className="space-y-6">
                    <FollowUpPanel
                        nextFollowUp={lead.nextFollowUp}
                        owner={lead.owner}
                        onUpdate={() => setFollowUpOpen(true)}
                    />
                    <LeadActivityTimeline activities={activities} />
                </div>

            </div>

            {/* MODALS */}
            <EditLeadModal 
                lead={lead} 
                open={editOpen} 
                onOpenChange={setEditOpen} 
                onSuccess={(l) => setLead(l)} 
            />
            <FollowUpModal 
                lead={lead} 
                open={followUpOpen} 
                onOpenChange={setFollowUpOpen} 
            />
            <ConvertCustomerModal
                lead={lead}
                open={convertOpen}
                onOpenChange={setConvertOpen}
                onSuccess={(l) => setLead({...l, stage: "CLOSED_WON"})}
            />
        </div>
    );
}
