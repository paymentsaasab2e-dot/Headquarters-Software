"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Archive,
  CheckCircle,
  Download,
  Edit,
  FileText,
  Rocket,
  Send,
  XCircle,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { PageNotFoundState } from "@/components/shared/page-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ProposalPreview } from "@/components/crm/proposals/proposal-preview";
import { ConvertToSubscriptionModal } from "@/components/crm/proposals/convert-to-subscription-modal";
import { CreateProposalModal } from "@/components/crm/proposals/modals/create-proposal-modal";
import { SendProposalModal } from "@/components/crm/proposals/modals/send-proposal-modal";
import { RejectProposalModal } from "@/components/crm/proposals/modals/reject-proposal-modal";
import { downloadProposalDocument } from "@/lib/crm-utils";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function ProposalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const proposalId = params.id as string;
  const {
    addProposalNote,
    convertProposalToSubscription,
    hydrated,
    state,
    updateProposal,
  } = useControlRoomStore();
  const proposal = state.proposals.find((item) => item.id === proposalId);
  const notes = state.proposalNotes[proposalId] ?? [];
  const [noteDraft, setNoteDraft] = useState("");
  const [isPreviewOpen, setPreviewOpen] = useState(false);
  const [isConvertModalOpen, setConvertModalOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [isSendOpen, setSendOpen] = useState(false);
  const [isRejectOpen, setRejectOpen] = useState(false);

  if (!proposal) {
    if (!hydrated) {
      return null;
    }

    return (
      <PageNotFoundState
        title="Proposal not found"
        description="This proposal is not available in the current CRM frontend state."
        onAction={() => router.push("/crm/proposals")}
        actionLabel="Back to Proposals"
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Proposal #${proposal.proposalNumber}`}
        description={`For ${proposal.companyName}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setPreviewOpen(true)}>
              Preview
            </Button>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => setSendOpen(true)}
              disabled={proposal.status === "REJECTED"}
            >
              <Send className="mr-2 h-4 w-4" />
              Send
            </Button>
            <Button variant="outline" onClick={() => downloadProposalDocument(proposal)}>
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
            <Button
              onClick={() => setConvertModalOpen(true)}
              disabled={proposal.status === "REJECTED"}
            >
              <Rocket className="mr-2 h-4 w-4" />
              Convert to Subscription
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <CardTitle>Proposal Details</CardTitle>
              <StatusBadge status={proposal.status} />
            </div>
            <div className="flex flex-wrap gap-2">
              {proposal.status !== "APPROVED" && proposal.status !== "REJECTED" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-emerald-600"
                  onClick={() => {
                    updateProposal(proposal.id, { status: "APPROVED" });
                    toast.success("Proposal approved", {
                      description: `${proposal.proposalNumber} is now approved in CRM state.`,
                    });
                  }}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve
                </Button>
              ) : null}
              {proposal.status !== "REJECTED" && proposal.status !== "APPROVED" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive"
                  onClick={() => setRejectOpen(true)}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject
                </Button>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-semibold">Company Information</h3>
                <p>{proposal.companyName}</p>
              </div>
              <div>
                <h3 className="font-semibold">Plan Details</h3>
                <p>{proposal.plan}</p>
              </div>
              <div>
                <h3 className="font-semibold">Modules Included</h3>
                <div className="flex flex-wrap gap-2">
                  {proposal.modules.map((module) => (
                    <Badge key={module} variant="secondary">
                      {module}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold">User Count</h3>
                <p>{proposal.usersCount}</p>
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold">Pricing Breakdown</h3>
              <div className="mt-2 space-y-2">
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span>${proposal.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-${proposal.discount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>${proposal.tax.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>${proposal.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4 text-primary" />
                Commercial State
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Billing Cycle</span>
                <span className="font-medium">{proposal.billingCycle}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Valid Until</span>
                <span className="font-medium">{proposal.validUntil}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Created By</span>
                <span className="font-medium">{proposal.createdBy}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Created At</span>
                <span className="font-medium">{proposal.createdAt}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Archive className="h-4 w-4 text-primary" />
                Internal Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {notes.length > 0 ? (
                notes.map((note, index) => (
                  <div
                    key={`${proposal.id}-note-${index}`}
                    className="rounded-lg border bg-muted/20 p-3 text-sm text-muted-foreground"
                  >
                    {note}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No internal notes saved yet for this proposal.
                </p>
              )}
              <Textarea
                placeholder="Add an internal note for sales, billing, or onboarding..."
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
              />
              <Button
                size="sm"
                onClick={() => {
                  if (!noteDraft.trim()) {
                    toast.error("Please enter a note before saving.");
                    return;
                  }
                  addProposalNote(proposal.id, noteDraft.trim());
                  setNoteDraft("");
                  toast.success("Note saved", {
                    description: `Saved a note against ${proposal.proposalNumber}.`,
                  });
                }}
              >
                Save Note
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ProposalPreview
        proposal={proposal}
        isOpen={isPreviewOpen}
        onClose={() => setPreviewOpen(false)}
      />

      <CreateProposalModal
        isOpen={isEditOpen}
        onClose={() => setEditOpen(false)}
        initialProposal={proposal}
        onSuccess={(updated) => {
          updateProposal(updated.id, updated);
          setEditOpen(false);
        }}
      />

      <SendProposalModal
        proposal={proposal}
        isOpen={isSendOpen}
        onClose={() => setSendOpen(false)}
        onSuccess={(updated) => {
          updateProposal(updated.id, updated);
          setSendOpen(false);
        }}
      />

      <RejectProposalModal
        proposal={proposal}
        isOpen={isRejectOpen}
        onClose={() => setRejectOpen(false)}
        onSuccess={(updated) => {
          updateProposal(updated.id, updated);
          setRejectOpen(false);
        }}
      />

      <ConvertToSubscriptionModal
        proposal={proposal}
        isOpen={isConvertModalOpen}
        onClose={() => setConvertModalOpen(false)}
        onSuccess={({ workspace, plan, activationStatus }) => {
          const result = convertProposalToSubscription(proposal.id, {
            workspace,
            plan,
            activationStatus,
          });

          if (result) {
            toast.success("Subscription created from proposal", {
              description: `${result.company.companyName} now appears in Companies, Billing, and onboarding.`,
            });
          }

          router.push(
            `/billing/subscriptions?status=${activationStatus === "TRIAL" ? "trial" : "active"}`
          );
        }}
      />
    </div>
  );
}
