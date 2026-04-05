"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Deal } from "@/lib/types/deal";
import { Paperclip } from "lucide-react";

interface NoteModalProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (note: string) => void;
}

export function NoteModal({ deal, open, onOpenChange, onSuccess }: NoteModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [note, setNote] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setTimeout(() => {
            onSuccess?.(note);
            toast.success("Note saved securely.");
            setIsLoading(false);
            setNote("");
            onOpenChange(false);
        }, 500);
    };

    if (!deal) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Note</DialogTitle>
                    <DialogDescription>
                        Attach a note or file to {deal.companyName}.
                    </DialogDescription>
                </DialogHeader>
                <form id="note-form" onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label>Note Content *</Label>
                        <Textarea placeholder="Type your note here..." className="h-24 resize-none" value={note} onChange={(event) => setNote(event.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label>Attach File (Optional)</Label>
                        <div className="flex items-center gap-2">
                            <Input type="file" className="flex-1" />
                            <Button type="button" variant="outline" size="icon"><Paperclip className="h-4 w-4" /></Button>
                        </div>
                    </div>
                </form>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" form="note-form" disabled={isLoading}>
                        {isLoading ? "Saving..." : "Save Note"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
