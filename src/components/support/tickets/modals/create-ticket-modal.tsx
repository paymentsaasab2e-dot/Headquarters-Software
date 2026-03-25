"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ticket, Priority } from "@/lib/types/ticket";
import { toast } from "sonner";
import { FileUp } from "lucide-react";

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ticket: Partial<Ticket>) => void;
}

export function CreateTicketModal({ isOpen, onClose, onSave }: CreateTicketModalProps) {
  const [formData, setFormData] = useState({
    companyName: "",
    subject: "",
    module: "",
    priority: "MEDIUM" as Priority,
    description: "",
  });

  const [files, setFiles] = useState<File[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName || !formData.subject || !formData.description || !formData.module) {
        toast.error("Please fill all required fields");
        return;
    }
    
    // Auto-generate mocked details
    const newTicket: Partial<Ticket> = {
      ...formData,
      status: "OPEN",
      ticketNumber: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      createdBy: "Alice Johnson", 
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachments: files.map(f => f.name),
      messages: [
        {
            id: `msg-1`,
            sender: "System Auto-Responder",
            senderRole: "SYSTEM",
            message: "Ticket created successfully and queued for agent review.",
            timestamp: new Date().toISOString(),
            isInternal: false
        }
      ]
    };

    onSave(newTicket);
    toast.success("Ticket created securely.");
    
    // Reset Data
    setFormData({ companyName: "", subject: "", module: "", priority: "MEDIUM", description: "" });
    setFiles([]);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
          setFiles(Array.from(e.target.files));
      }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Support Ticket</DialogTitle>
            <DialogDescription>
              Open a new incident or request on behalf of a tenant organization.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Tenant Company <span className="text-destructive">*</span></Label>
              <Select value={formData.companyName} onValueChange={(v) => setFormData(f => ({...f, companyName: v || ""}))}>
                <SelectTrigger><SelectValue placeholder="Select company" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Innovate Inc.">Innovate Inc.</SelectItem>
                  <SelectItem value="Solutions Corp.">Solutions Corp.</SelectItem>
                  <SelectItem value="Tech Giants">Tech Giants</SelectItem>
                  <SelectItem value="Digital Future">Digital Future</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>System Module <span className="text-destructive">*</span></Label>
              <Select value={formData.module} onValueChange={(v) => setFormData(f => ({...f, module: v || ""}))}>
                <SelectTrigger><SelectValue placeholder="Select affected area" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Authentication">Authentication</SelectItem>
                  <SelectItem value="Billing">Billing</SelectItem>
                  <SelectItem value="API">API Engine</SelectItem>
                  <SelectItem value="UI/UX">UI/UX / Dashboard</SelectItem>
                  <SelectItem value="Performance">System Performance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Priority Level</Label>
                  <Select value={formData.priority} onValueChange={(v) => setFormData(f => ({...f, priority: v as Priority}))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="CRITICAL">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
            </div>

            <div className="space-y-2">
              <Label>Subject Title <span className="text-destructive">*</span></Label>
              <Input 
                placeholder="Brief issue summary" 
                value={formData.subject}
                onChange={(e) => setFormData(f => ({...f, subject: e.target.value}))}
              />
            </div>

            <div className="space-y-2">
              <Label>Detailed Description <span className="text-destructive">*</span></Label>
              <Textarea 
                placeholder="Provide steps to reproduce, user impact, or log captures..."
                className="min-h-[120px] resize-none"
                value={formData.description}
                onChange={(e) => setFormData(f => ({...f, description: e.target.value}))}
              />
            </div>

            <div className="space-y-2">
              <Label>Attachments (Max 3. Optional)</Label>
              <Input 
                 type="file" 
                 multiple 
                 onChange={handleFileChange}
                 className="text-muted-foreground file:bg-muted file:border-0 file:rounded-md file:text-foreground hover:file:bg-muted/80 cursor-pointer"
              />
              {files.length > 0 && (
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <FileUp className="h-3 w-3" /> {files.length} file(s) attached
                  </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Create Ticket</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
