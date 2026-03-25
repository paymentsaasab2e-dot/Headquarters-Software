"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Company } from "@/lib/types/company";

interface SuspendCompanyModalProps {
    isOpen: boolean;
    onClose: () => void;
    company: Company | null;
    onSuspend: (companyId: string, reason: string, notes: string) => void;
}

export function SuspendCompanyModal({ isOpen, onClose, company, onSuspend }: SuspendCompanyModalProps) {
    const [reason, setReason] = useState("");
    const [notes, setNotes] = useState("");

    const handleSuspend = () => {
        if (!company) return;
        onSuspend(company.id, reason, notes);
        setReason("");
        setNotes("");
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="text-destructive">Suspend Tenant</DialogTitle>
                    <DialogDescription>
                        Suspending {company?.companyName} will immediately halt their access to the SaaS platform.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label>Reason for Suspension <span className="text-destructive">*</span></Label>
                        <Select value={reason} onValueChange={(v) => setReason(v as string)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select reason" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="NON_PAYMENT">Non-Payment</SelectItem>
                                <SelectItem value="TOS_VIOLATION">Terms of Service Violation</SelectItem>
                                <SelectItem value="USER_REQUEST">Customer Request</SelectItem>
                                <SelectItem value="OTHER">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Admin Notes</Label>
                        <Textarea 
                            placeholder="Add internal notes regarding this suspension..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button variant="destructive" onClick={handleSuspend} disabled={!reason}>
                        Suspend Tenant
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
