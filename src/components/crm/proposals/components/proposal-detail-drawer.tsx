"use client";

import { useEffect, useState } from "react";
import { Proposal } from "@/lib/types/proposal";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Calendar, DollarSign, Edit, Send, Download, Tag, FileText, CheckCircle, XCircle, Copy, Clock, Mail, Rocket, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface ProposalDetailDrawerProps {
    proposal: Proposal | null;
    isOpen: boolean;
    onClose: () => void;
    onEdit?: (p: Proposal) => void;
    onSend?: (p: Proposal) => void;
    onDuplicate?: (p: Proposal) => void;
    onApprove?: (p: Proposal) => void;
    onReject?: (p: Proposal) => void;
    onDownload?: (p: Proposal) => void;
    onConvert?: (p: Proposal) => void;
    notes?: string[];
    onSaveNote?: (p: Proposal, note: string) => void;
}

export function ProposalDetailDrawer({ proposal, isOpen, onClose, onEdit, onSend, onDuplicate, onApprove, onReject, onDownload, onConvert, notes = [], onSaveNote }: ProposalDetailDrawerProps) {
    const [isDownloading, setIsDownloading] = useState(false);
    const [noteDraft, setNoteDraft] = useState("");

    useEffect(() => {
        if (isOpen) {
            setNoteDraft("");
        }
    }, [isOpen, proposal?.id]);

    if (!proposal) return null;

    const handleDownload = () => {
        if (onDownload) {
            onDownload(proposal);
            return;
        }
        setIsDownloading(true);
        const promise = new Promise((resolve) => setTimeout(resolve, 1500));
        toast.promise(promise, {
            loading: 'Generating PDF document...',
            success: 'PDF downloaded successfully.',
            error: 'Failed to generate PDF.',
        });
        promise.then(() => setIsDownloading(false));
    };

    const statusColors = {
        DRAFT: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300",
        SENT: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900 dark:text-blue-300",
        VIEWED: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900 dark:text-purple-300",
        APPROVED: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900 dark:text-emerald-300",
        REJECTED: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900 dark:text-red-300",
        EXPIRED: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900 dark:text-orange-300",
    };

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-full sm:max-w-[700px] sm:w-[700px] p-0 flex flex-col h-full bg-background/95 backdrop-blur-sm shadow-2xl">
                
                {/* Header Section */}
                <div className="p-6 border-b shrink-0 flex flex-col gap-4 bg-background z-10 sticky top-0">
                    <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                                <Badge className={`text-[10px] uppercase font-bold tracking-wider ${statusColors[proposal.status]}`}>
                                    {proposal.status}
                                </Badge>
                                <span className="text-xs font-mono text-muted-foreground border px-1.5 py-0.5 rounded bg-muted/30">
                                    {proposal.proposalNumber}
                                </span>
                            </div>
                            <SheetTitle className="text-2xl font-bold truncate tracking-tight">{proposal.companyName}</SheetTitle>
                            <div className="text-muted-foreground mt-1 text-sm flex items-center gap-2">
                                <Calendar className="h-4 w-4" /> Valid until: {new Date(proposal.validUntil).toLocaleDateString()}
                            </div>
                        </div>
                        <div className="text-right shrink-0">
                            <div className="text-3xl font-bold tracking-tight text-foreground">
                                ${(proposal.total / 1000).toFixed(1)}k
                            </div>
                            <div className="text-sm text-muted-foreground font-medium">{proposal.billingCycle}</div>
                        </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex gap-2 flex-wrap pt-2">
                        {proposal.status !== 'APPROVED' && proposal.status !== 'REJECTED' && (
                            <>
                                <Button variant="default" size="sm" onClick={() => onSend?.(proposal)}>
                                    <Send className="h-4 w-4 mr-2" /> Send
                                </Button>
                                <Button variant="secondary" size="sm" onClick={() => onEdit?.(proposal)}>
                                    <Edit className="h-4 w-4 mr-2" /> Edit
                                </Button>
                            </>
                        )}
                        
                        <Button variant="outline" size="sm" onClick={handleDownload} disabled={isDownloading}>
                            <Download className={`h-4 w-4 mr-2 ${isDownloading ? 'animate-bounce' : ''}`} /> PDF
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => onDuplicate?.(proposal)}>
                            <Copy className="h-4 w-4 mr-2" /> Duplicate
                        </Button>
                        {proposal.status !== 'DRAFT' && proposal.status !== 'REJECTED' && (
                            <Button variant="outline" size="sm" onClick={() => onConvert?.(proposal)}>
                                <Rocket className="h-4 w-4 mr-2" /> Convert
                            </Button>
                        )}

                        <div className="flex-1" />
                        
                        {proposal.status === 'SENT' || proposal.status === 'VIEWED' ? (
                            <>
                                <Button variant="outline" size="sm" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/30" onClick={() => onApprove?.(proposal)}>
                                    <CheckCircle className="h-4 w-4 mr-2" /> Approve
                                </Button>
                                <Button variant="outline" size="sm" className="text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => onReject?.(proposal)}>
                                    <XCircle className="h-4 w-4 mr-2" /> Reject
                                </Button>
                            </>
                        ) : null}
                    </div>
                </div>

                {/* Content Section */}
                <ScrollArea className="flex-1">
                    <Tabs defaultValue="preview" className="w-full">
                        <div className="px-6 py-2 border-b bg-background/50 sticky top-0 z-10 backdrop-blur-md">
                            <TabsList className="grid w-full grid-cols-3 bg-muted/50 h-10">
                                <TabsTrigger value="preview" className="text-xs uppercase tracking-wider font-semibold">Preview</TabsTrigger>
                                <TabsTrigger value="timeline" className="text-xs uppercase tracking-wider font-semibold">Timeline & Activity</TabsTrigger>
                                <TabsTrigger value="notes" className="text-xs uppercase tracking-wider font-semibold">Notes</TabsTrigger>
                            </TabsList>
                        </div>
                        
                        <div className="p-6">
                            <TabsContent value="preview" className="mt-0 space-y-8 animate-in fade-in duration-300">
                                {/* Simulated PDF Document UI */}
                                <div className="border rounded-xl p-8 bg-card shadow-sm space-y-8 relative overflow-hidden">
                                    {/* Watermark */}
                                    {proposal.status === 'APPROVED' && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-emerald-500/10 font-black text-9xl pointer-events-none select-none">
                                            APPROVED
                                        </div>
                                    )}
                                    {proposal.status === 'REJECTED' && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45 text-destructive/10 font-black text-9xl pointer-events-none select-none">
                                            REJECTED
                                        </div>
                                    )}

                                    {/* Doc Header */}
                                    <div className="flex justify-between items-end border-b pb-6">
                                        <div>
                                            <h2 className="text-3xl font-bold tracking-tight text-foreground">PROPOSAL</h2>
                                            <p className="text-muted-foreground mt-1 text-sm font-medium">{proposal.proposalNumber}</p>
                                        </div>
                                        <div className="text-right text-sm text-foreground/80 space-y-1 font-medium">
                                            <p>Prepared By: {proposal.createdBy}</p>
                                            <p>Issue Date: {new Date(proposal.createdAt).toLocaleDateString()}</p>
                                            <p>Valid Until: {new Date(proposal.validUntil).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    {/* To / From */}
                                    <div className="grid grid-cols-2 gap-12">
                                        <div>
                                            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Prepared For</h4>
                                            <p className="font-semibold text-lg">{proposal.companyName}</p>
                                            <p className="text-sm text-muted-foreground">Deal Ref: DL-{proposal.dealId}</p>
                                        </div>
                                    </div>

                                    {/* SaaS Plan Spec */}
                                    <div className="bg-muted/30 rounded-lg p-5 border border-border/50">
                                        <h4 className="text-sm font-bold border-b pb-3 mb-4 flex items-center gap-2">
                                            <Tag className="h-4 w-4 text-primary" /> Subscription Package
                                        </h4>
                                        <div className="grid grid-cols-2 gap-y-4 text-sm">
                                            <div className="text-muted-foreground">Base Plan</div>
                                            <div className="font-medium text-right">{proposal.plan}</div>
                                            
                                            <div className="text-muted-foreground">Seats/Users</div>
                                            <div className="font-medium text-right">{proposal.usersCount}</div>

                                            <div className="text-muted-foreground">Billing Cycle</div>
                                            <div className="font-medium text-right">{proposal.billingCycle}</div>

                                            <div className="text-muted-foreground">Included Modules</div>
                                            <div className="flex flex-wrap justify-end gap-1">
                                                {proposal.modules.map(m => (
                                                    <Badge key={m} variant="secondary" className="text-[10px]">{m}</Badge>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Financial Breakdown Table */}
                                    <div>
                                        <h4 className="text-sm font-bold border-b pb-3 mb-4 flex items-center gap-2">
                                            <DollarSign className="h-4 w-4 text-primary" /> Cost Breakdown
                                        </h4>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex justify-between items-center py-2 border-b border-dashed">
                                                <span className="text-muted-foreground">Base Subscription Cost</span>
                                                <span className="font-medium">${proposal.amount.toLocaleString()}</span>
                                            </div>
                                            {proposal.discount > 0 && (
                                                <div className="flex justify-between items-center py-2 border-b border-dashed text-emerald-600">
                                                    <span>Discount Applied</span>
                                                    <span className="font-medium">-${proposal.discount.toLocaleString()}</span>
                                                </div>
                                            )}
                                            {proposal.tax > 0 && (
                                                <div className="flex justify-between items-center py-2 border-b border-dashed">
                                                    <span className="text-muted-foreground">Est. Tax</span>
                                                    <span className="font-medium">${proposal.tax.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between items-center py-4 text-lg font-bold">
                                                <span>Total Investment</span>
                                                <span className="text-primary">${proposal.total.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Terms */}
                                    <div className="pt-6 border-t text-xs text-muted-foreground space-y-2">
                                        <p className="font-bold flex items-center gap-1.5"><ShieldAlert className="h-3 w-3" /> Terms & Conditions</p>
                                        <p>Standard 30-day payment terms apply. Confidentiality agreement active. This proposal is valid until the specified Valid Until date, after which pricing may be subject to change.</p>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="timeline" className="mt-0 space-y-6">
                                <div className="relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                                    
                                    {proposal.status === 'APPROVED' && (
                                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active mb-8">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-emerald-100 text-emerald-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                                <CheckCircle className="h-5 w-5" />
                                            </div>
                                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                                <div className="flex items-center justify-between space-x-2 mb-1">
                                                    <div className="font-semibold text-sm">Proposal Approved</div>
                                                    <time className="text-xs font-medium text-muted-foreground">Today, 10:42 AM</time>
                                                </div>
                                                <div className="text-sm text-slate-500">Client signed and accepted the structural terms. Workspace provisioning triggered.</div>
                                            </div>
                                        </div>
                                    )}

                                    {proposal.status === 'REJECTED' && (
                                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active mb-8">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-red-100 text-red-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                                <XCircle className="h-5 w-5" />
                                            </div>
                                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                                <div className="flex items-center justify-between space-x-2 mb-1">
                                                    <div className="font-semibold text-sm">Proposal Rejected</div>
                                                    <time className="text-xs font-medium text-muted-foreground">Today, 09:15 AM</time>
                                                </div>
                                                <div className="text-sm text-slate-500">Client declined. Reason: Budget constraints.</div>
                                            </div>
                                        </div>
                                    )}

                                    {(proposal.status === 'VIEWED' || proposal.status === 'APPROVED' || proposal.status === 'REJECTED') && (
                                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group mb-8">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-purple-100 text-purple-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                                <FileText className="h-5 w-5" />
                                            </div>
                                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                                <div className="flex items-center justify-between space-x-2 mb-1">
                                                    <div className="font-semibold text-sm">Document Viewed</div>
                                                    <time className="text-xs font-medium text-muted-foreground">Yesterday, 2:30 PM</time>
                                                </div>
                                                <div className="text-sm text-slate-500">Client accessed the secure proposal link. Time spent: 14 mins.</div>
                                            </div>
                                        </div>
                                    )}

                                    {(proposal.status !== 'DRAFT') && (
                                        <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group mb-8">
                                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-blue-100 text-blue-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                                <Mail className="h-5 w-5" />
                                            </div>
                                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                                <div className="flex items-center justify-between space-x-2 mb-1">
                                                    <div className="font-semibold text-sm">Proposal Sent</div>
                                                    <time className="text-xs font-medium text-muted-foreground">Aug 1, 2024</time>
                                                </div>
                                                <div className="text-sm text-slate-500">Email delivered successfully to primary contact.</div>
                                            </div>
                                        </div>
                                    )}

                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-100 text-slate-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                            <Clock className="h-5 w-5" />
                                        </div>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                            <div className="flex items-center justify-between space-x-2 mb-1">
                                                <div className="font-semibold text-sm">Draft Created</div>
                                                <time className="text-xs font-medium text-muted-foreground">{new Date(proposal.createdAt).toLocaleDateString()}</time>
                                            </div>
                                            <div className="text-sm text-slate-500">Initial quotation generated by {proposal.createdBy}.</div>
                                        </div>
                                    </div>

                                </div>
                            </TabsContent>

                            <TabsContent value="notes" className="mt-0">
                                <div className="space-y-4">
                                    {notes.length > 0 ? (
                                        notes.map((note, index) => (
                                            <div key={`${proposal.id}-note-${index}`} className="border rounded-lg p-4 bg-muted/20">
                                                <h4 className="font-semibold text-sm mb-2">Internal Note {index + 1}</h4>
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    {note}
                                                </p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="border rounded-lg p-4 bg-muted/20 text-sm text-muted-foreground">
                                            No internal notes yet. Save guidance here before sending the commercial handoff forward.
                                        </div>
                                    )}
                                    <Textarea
                                        placeholder="Add a new internal note..."
                                        className="min-h-[100px]"
                                        value={noteDraft}
                                        onChange={(event) => setNoteDraft(event.target.value)}
                                    />
                                    <div className="flex justify-end">
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                if (!noteDraft.trim()) {
                                                    toast.error("Please add a note before saving.");
                                                    return;
                                                }
                                                onSaveNote?.(proposal, noteDraft.trim());
                                                setNoteDraft("");
                                            }}
                                        >
                                            Save Note
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>
                        </div>
                    </Tabs>
                </ScrollArea>
            </SheetContent>
        </Sheet>
    );
}
