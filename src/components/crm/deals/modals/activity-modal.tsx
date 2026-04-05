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
import { DealActivityInput } from "@/lib/control-room-store";

interface ActivityModalProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (activity: DealActivityInput) => void;
}

export function ActivityModal({ deal, open, onOpenChange, onSuccess }: ActivityModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [type, setType] = useState("CALL");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [owner, setOwner] = useState("");
    const [notes, setNotes] = useState("");

    const resetForm = () => {
        setType("CALL");
        setDate("");
        setTime("");
        setOwner(deal?.owner ?? "");
        setNotes("");
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            onSuccess?.({
                type: type as DealActivityInput["type"],
                title: `${type.toLowerCase()} scheduled`,
                description: notes || `${type} scheduled for ${deal?.companyName ?? "the account"}.`,
                dueDate: date && time ? `${date}T${time}:00` : date || undefined,
                owner: owner || deal?.owner,
                status: "scheduled",
            });
            toast.success("Activity scheduled!");
            setIsLoading(false);
            resetForm();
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
                            <Input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Time</Label>
                            <Input type="time" required value={time} onChange={(event) => setTime(event.target.value)} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Assigned User</Label>
                        <Input value={owner || deal.owner} onChange={(event) => setOwner(event.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label>Notes</Label>
                        <Textarea placeholder="Agenda or details..." className="h-20 resize-none" value={notes} onChange={(event) => setNotes(event.target.value)} />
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
