"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Ticket } from "@/lib/types/ticket";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

interface AssignAgentModalProps {
  ticket: Ticket | null;
  isOpen: boolean;
  onClose: () => void;
  onAssign: (ticketId: string, agentName: string, notes?: string) => void;
}

const AGENTS = ["John Doe", "Jane Smith", "Peter Jones", "Alice Johnson", "David Wilson", "Unassigned"];

export function AssignAgentModal({ ticket, isOpen, onClose, onAssign }: AssignAgentModalProps) {
  const [selectedAgent, setSelectedAgent] = useState("Unassigned");
  const [internalNote, setInternalNote] = useState("");

  useEffect(() => {
    if (ticket && ticket.assignedTo) {
        setSelectedAgent(ticket.assignedTo);
    } else {
        setSelectedAgent("Unassigned");
    }
  }, [ticket]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket) return;

    onAssign(ticket.id, selectedAgent === "Unassigned" ? "" : selectedAgent, internalNote);
    toast.success(`Ticket assigned to ${selectedAgent}`);
    setInternalNote("");
    onClose();
  };

  if (!ticket) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Assign Support Agent</DialogTitle>
            <DialogDescription>
              Reassign ticket <strong>{ticket.ticketNumber}</strong> to a specific support engineer.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Target Engineer</Label>
              <Select value={selectedAgent} onValueChange={(v) => setSelectedAgent(v || "Unassigned")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select agent..." />
                </SelectTrigger>
                <SelectContent>
                  {AGENTS.map((agent) => (
                    <SelectItem key={agent} value={agent}>
                      {agent}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
               <Label>Internal Handover Note <span className="text-muted-foreground font-normal">(Optional)</span></Label>
               <Textarea 
                 placeholder="Context for the new agent..."
                 value={internalNote}
                 onChange={(e) => setInternalNote(e.target.value)}
                 className="resize-none"
               />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Confirm Assignment</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
