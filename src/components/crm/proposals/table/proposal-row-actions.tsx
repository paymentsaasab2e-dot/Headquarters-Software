"use client";

import { Proposal } from "@/lib/types/proposal";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, FileText, Edit, Send, Copy, Download, CheckCircle, XCircle, Trash } from "lucide-react";

export interface ProposalTableActions {
    onView: (p: Proposal) => void;
    onEdit: (p: Proposal) => void;
    onSend: (p: Proposal) => void;
    onDuplicate: (p: Proposal) => void;
    onDownload: (p: Proposal) => void;
    onApprove: (p: Proposal) => void;
    onReject: (p: Proposal) => void;
    onDelete: (p: Proposal) => void;
}

interface ProposalRowActionsProps {
    proposal: Proposal;
    actions: ProposalTableActions;
}

export function ProposalRowActions({ proposal, actions }: ProposalRowActionsProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
                <DropdownMenuItem onClick={() => actions.onView(proposal)}>
                    <FileText className="mr-2 h-4 w-4" /> View Proposal
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.onEdit(proposal)}>
                    <Edit className="mr-2 h-4 w-4" /> Edit Proposal
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                
                <DropdownMenuItem onClick={() => actions.onSend(proposal)} disabled={proposal.status === 'APPROVED' || proposal.status === 'REJECTED'}>
                    <Send className="mr-2 h-4 w-4" /> Send Proposal
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.onDuplicate(proposal)}>
                    <Copy className="mr-2 h-4 w-4" /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => actions.onDownload(proposal)}>
                    <Download className="mr-2 h-4 w-4" /> Download PDF
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem 
                    onClick={() => actions.onApprove(proposal)}
                    disabled={proposal.status === 'APPROVED' || proposal.status === 'REJECTED'}
                    className="text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50 dark:focus:bg-emerald-950/30"
                >
                    <CheckCircle className="mr-2 h-4 w-4" /> Approve
                </DropdownMenuItem>
                <DropdownMenuItem 
                    onClick={() => actions.onReject(proposal)}
                    disabled={proposal.status === 'APPROVED' || proposal.status === 'REJECTED'}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                >
                    <XCircle className="mr-2 h-4 w-4" /> Reject
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                
                <DropdownMenuItem onClick={() => actions.onDelete(proposal)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                    <Trash className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
