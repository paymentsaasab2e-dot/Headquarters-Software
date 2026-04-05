"use client"

import { useEffect, useState } from "react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface EmailAccountOwnerModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  recipientName: string
  recipientEmail: string
  companyName: string
  defaultContext: string
  onSend: (payload: { subject: string; message: string }) => void
}

export function EmailAccountOwnerModal({
  open,
  onOpenChange,
  recipientName,
  recipientEmail,
  companyName,
  defaultContext,
  onSend,
}: EmailAccountOwnerModalProps) {
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")

  useEffect(() => {
    if (!open) {
      return
    }

    setSubject(`Capacity review for ${companyName}`)
    setMessage(
      `Hi ${recipientName},\n\nWe reviewed the current tenant usage for ${companyName}. ${defaultContext}\n\nPlease let us know if you want us to align seats, add-ons, or plan coverage in the next billing cycle.\n\nThanks,\nSAASA Control Room`
    )
  }, [companyName, defaultContext, open, recipientName])

  const handleSend = () => {
    onSend({ subject, message })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Email Account Owner</DialogTitle>
          <DialogDescription>
            Prepare a platform-side outreach message to {recipientName} at {recipientEmail}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="owner-email-subject">Subject</Label>
            <Input
              id="owner-email-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="owner-email-message">Message</Label>
            <Textarea
              id="owner-email-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={12}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSend}>Queue Outreach</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
