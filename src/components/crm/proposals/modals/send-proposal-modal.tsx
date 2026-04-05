"use client";

import { useEffect, useState } from "react";
import { Proposal } from "@/lib/types/proposal";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Mail, Send } from "lucide-react";

interface SendProposalModalProps {
    proposal: Proposal | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (updated: Proposal) => void;
}

export function SendProposalModal({ proposal, isOpen, onClose, onSuccess }: SendProposalModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!proposal || !isOpen) {
            return;
        }

        setEmail(`billing@${proposal.companyName.toLowerCase().replace(/\s+/g, '')}.com`);
        setSubject(`Proposal ${proposal.proposalNumber} from SAASA B2E`);
        setMessage(`Hi Team,\n\nPlease find attached the subscription proposal for the ${proposal.plan} plan including ${proposal.usersCount} users.\n\nThe investment total is $${proposal.total.toLocaleString()}.\n\nLooking forward to working together!\n\nBest,\nYour Sales Team`);
    }, [proposal, isOpen]);

    const handleSubmit = async () => {
        if (!email || !subject) {
            toast.error("Please fill in required fields.");
            return;
        }

        setIsSubmitting(true);
        
        // Simulate sending email
        setTimeout(() => {
            if (proposal) {
                const updatedProposal: Proposal = {
                    ...proposal,
                    status: "SENT",
                };
                
                toast.success("Proposal Sent", {
                    description: `Successfully dispatched to ${email}.`,
                });
                
                onSuccess?.(updatedProposal);
            }
            setIsSubmitting(false);
            onClose();
        }, 1200);
    };

    if (!proposal) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Send className="h-5 w-5 text-primary" />
                        Send Proposal to Client
                    </DialogTitle>
                    <DialogDescription>
                        Dispatch {proposal.proposalNumber} directly to {proposal.companyName}.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Recipient Email</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input 
                                className="pl-9" 
                                placeholder="client@example.com" 
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                            />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <Label>Subject Line</Label>
                        <Input 
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Message Body</Label>
                        <Textarea 
                            className="h-32 font-sans text-sm" 
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isSubmitting ? "Sending..." : "Send Email"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
