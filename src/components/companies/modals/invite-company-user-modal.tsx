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
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CompanyWorkspaceUser } from "@/lib/types/company-workspace"

interface InviteCompanyUserModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  companyName: string
  onInvite: (user: CompanyWorkspaceUser) => void
}

const roleOptions = [
  "ADMIN",
  "HR_MANAGER",
  "FINANCE",
  "VIEWER",
] satisfies CompanyWorkspaceUser["role"][]

export function InviteCompanyUserModal({
  open,
  onOpenChange,
  companyName,
  onInvite,
}: InviteCompanyUserModalProps) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<CompanyWorkspaceUser["role"]>("ADMIN")
  const [department, setDepartment] = useState("Operations")
  const [sendWelcome, setSendWelcome] = useState(true)
  const [requireMfa, setRequireMfa] = useState(true)

  useEffect(() => {
    if (!open) {
      setName("")
      setEmail("")
      setRole("ADMIN")
      setDepartment("Operations")
      setSendWelcome(true)
      setRequireMfa(true)
    }
  }, [open])

  const handleInvite = () => {
    if (!name || !email) {
      return
    }

    onInvite({
      id: `user-${Date.now()}`,
      name,
      email,
      role,
      status: "INVITED",
      department,
      lastLogin: null,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Invite Workspace User</DialogTitle>
          <DialogDescription>
            Provision a new admin-facing seat for {companyName} and send a controlled invite link.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="invite-name">Full Name</Label>
            <Input
              id="invite-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Riya Operations"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-email">Email Address</Label>
            <Input
              id="invite-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="riya@company.com"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={role}
                onValueChange={(value) => {
                  if (value) {
                    setRole(value as CompanyWorkspaceUser["role"])
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roleOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="invite-department">Department</Label>
              <Input
                id="invite-department"
                value={department}
                onChange={(event) => setDepartment(event.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Send welcome email</p>
                <p className="text-xs text-muted-foreground">
                  Trigger a frontend-only invite confirmation and onboarding note.
                </p>
              </div>
              <Checkbox
                checked={sendWelcome}
                onCheckedChange={(checked) => setSendWelcome(Boolean(checked))}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Require MFA on first login</p>
                <p className="text-xs text-muted-foreground">
                  Mark the invite as security-sensitive in the workspace access log.
                </p>
              </div>
              <Checkbox
                checked={requireMfa}
                onCheckedChange={(checked) => setRequireMfa(Boolean(checked))}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleInvite}>
            {sendWelcome ? "Send Invite" : "Create Pending Seat"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
