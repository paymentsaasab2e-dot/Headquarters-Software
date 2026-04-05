"use client"

import { useEffect, useState } from "react"
import { Loader2, Rocket, Sparkles } from "lucide-react"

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
import { Proposal } from "@/lib/types/proposal"
import { getSubscriptionPlanFromProposal } from "@/lib/crm-utils"

interface ConvertToSubscriptionModalProps {
  proposal: Proposal | null
  isOpen: boolean
  onClose: () => void
  onSuccess?: (payload: {
    workspace: string
    plan: string
    activationStatus: "ACTIVE" | "TRIAL"
  }) => void
}

function getWorkspaceSlug(companyName: string) {
  return companyName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export function ConvertToSubscriptionModal({
  proposal,
  isOpen,
  onClose,
  onSuccess,
}: ConvertToSubscriptionModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [workspace, setWorkspace] = useState("")
  const [activationStatus, setActivationStatus] = useState<"ACTIVE" | "TRIAL">("ACTIVE")

  useEffect(() => {
    if (!proposal || !isOpen) {
      return
    }

    setWorkspace(getWorkspaceSlug(proposal.companyName))
    setActivationStatus(proposal.total >= 20000 ? "ACTIVE" : "TRIAL")
  }, [isOpen, proposal])

  if (!proposal) return null

  const mappedPlan = getSubscriptionPlanFromProposal(proposal)

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            Convert to Subscription
          </DialogTitle>
          <DialogDescription>
            Create a subscription-ready tenant record from {proposal.proposalNumber}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="rounded-xl border bg-muted/20 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              Conversion Summary
            </div>
            <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Company</p>
                <p className="font-medium">{proposal.companyName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Plan Mapping</p>
                <p className="font-medium">{mappedPlan}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Modules</p>
                <p className="font-medium">{proposal.modules.join(", ")}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Users</p>
                <p className="font-medium">{proposal.usersCount}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proposal-workspace">Workspace Slug</Label>
            <Input
              id="proposal-workspace"
              value={workspace}
              onChange={(event) => setWorkspace(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Activation Mode</Label>
            <Select
              value={activationStatus}
              onValueChange={(value) => {
                if (value) {
                  setActivationStatus(value as "ACTIVE" | "TRIAL")
                }
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Activate immediately</SelectItem>
                <SelectItem value="TRIAL">Start on trial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              setIsSubmitting(true)
              setTimeout(() => {
                onSuccess?.({
                  workspace,
                  plan: mappedPlan,
                  activationStatus,
                })
                setIsSubmitting(false)
                onClose()
              }, 700)
            }}
            disabled={!workspace || isSubmitting}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? "Converting..." : "Create Subscription"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
