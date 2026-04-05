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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Company } from "@/lib/types/company"

interface EditCompanyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  company: Company | null
  onSave: (company: Company) => void
}

export function EditCompanyModal({
  open,
  onOpenChange,
  company,
  onSave,
}: EditCompanyModalProps) {
  const [draft, setDraft] = useState<Company | null>(company)

  useEffect(() => {
    setDraft(company)
  }, [company])

  if (!draft) {
    return null
  }

  const updateDraft = <K extends keyof Company>(key: K, value: Company[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current))
  }

  const handleSave = () => {
    if (!draft.companyName || !draft.workspace || !draft.contactEmail) {
      return
    }

    onSave(draft)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Company</DialogTitle>
          <DialogDescription>
            Update the tenant profile, workspace identity, and primary contact details.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-2 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="company-name">Company Name</Label>
            <Input
              id="company-name"
              value={draft.companyName}
              onChange={(event) => updateDraft("companyName", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workspace-slug">Workspace Slug</Label>
            <Input
              id="workspace-slug"
              value={draft.workspace}
              onChange={(event) => updateDraft("workspace", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="industry">Industry</Label>
            <Input
              id="industry"
              value={draft.industry}
              onChange={(event) => updateDraft("industry", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Country</Label>
            <Select
              value={draft.country}
              onValueChange={(value) => {
                if (value) {
                  updateDraft("country", value)
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="United States">United States</SelectItem>
                <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                <SelectItem value="Canada">Canada</SelectItem>
                <SelectItem value="India">India</SelectItem>
                <SelectItem value="Germany">Germany</SelectItem>
                <SelectItem value="Australia">Australia</SelectItem>
                <SelectItem value="Singapore">Singapore</SelectItem>
                <SelectItem value="Japan">Japan</SelectItem>
                <SelectItem value="Switzerland">Switzerland</SelectItem>
                <SelectItem value="New Zealand">New Zealand</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="company-size">Company Size</Label>
            <Input
              id="company-size"
              value={draft.companySize}
              onChange={(event) => updateDraft("companySize", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Subscription Status</Label>
            <Select
              value={draft.subscriptionStatus}
              onValueChange={(value) => {
                if (value) {
                  updateDraft(
                    "subscriptionStatus",
                    value as Company["subscriptionStatus"]
                  )
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="TRIAL">Trial</SelectItem>
                <SelectItem value="PAST_DUE">Past Due</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-name">Primary Contact</Label>
            <Input
              id="contact-name"
              value={draft.contactName}
              onChange={(event) => updateDraft("contactName", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-email">Contact Email</Label>
            <Input
              id="contact-email"
              type="email"
              value={draft.contactEmail}
              onChange={(event) => updateDraft("contactEmail", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-phone">Contact Phone</Label>
            <Input
              id="contact-phone"
              value={draft.contactPhone}
              onChange={(event) => updateDraft("contactPhone", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="renewal-date">Renewal Date</Label>
            <Input
              id="renewal-date"
              type="date"
              value={draft.renewalDate.slice(0, 10)}
              onChange={(event) => updateDraft("renewalDate", event.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
