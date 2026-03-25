"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Deal } from "@/lib/types/deal";

interface ActivityModalProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ActivityModal({ deal, open, onOpenChange }: ActivityModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [type, setType] = useState("CALL");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            toast.success("Activity scheduled!");
            setIsLoading(false);
            onOpenChange(false);
        }, 500);
    };

    if (!deal) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Schedule Activity</DialogTitle>
                    <DialogDescription>
                        Schedule a new activity for {deal.companyName}.
                    </DialogDescription>
                </DialogHeader>
                <form id="activity-form" onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Activity Type</Label>
                        <Select value={type} onValueChange={(v) => { if(v) setType(v) }}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="CALL">Call</SelectItem>
                                <SelectItem value="MEETING">Meeting</SelectItem>
                                <SelectItem value="DEMO">Demo</SelectItem>
                                <SelectItem value="EMAIL">Email</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input type="date" required />
                        </div>
                        <div className="space-y-2">
                            <Label>Time</Label>
                            <Input type="time" required />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Assigned User</Label>
                        <Input defaultValue={deal.owner} required />
                    </div>
                    <div className="space-y-2">
                        <Label>Notes</Label>
                        <Textarea placeholder="Agenda or details..." className="h-20 resize-none" />
                    </div>
                </form>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" form="activity-form" disabled={isLoading}>
                        {isLoading ? "Scheduling..." : "Schedule Activity"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
