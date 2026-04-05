"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit,
  MessageSquare,
  Tag,
  Trash2,
  User,
  XCircle,
} from "lucide-react";

import { useControlRoomStore } from "@/lib/control-room-store";
import { PageNotFoundState } from "@/components/shared/page-state";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateDealModal } from "@/components/crm/deals/modals/create-deal-modal";
import { EditDealModal } from "@/components/crm/deals/modals/edit-deal-modal";
import { ActivityModal } from "@/components/crm/deals/modals/activity-modal";
import { NoteModal } from "@/components/crm/deals/modals/note-modal";
import { MarkWonModal } from "@/components/crm/deals/modals/mark-won-modal";
import { MarkLostModal } from "@/components/crm/deals/modals/mark-lost-modal";
import type { Deal } from "@/lib/types/deal";

function formatStageLabel(stage: string) {
  return stage.replace(/_/g, " ");
}

export default function DealDetailPageClient() {
  const params = useParams();
  const router = useRouter();
  const dealId = params.id as string;
  const {
    addDealActivity,
    addDealNote,
    deleteDeal,
    hydrated,
    markDealWon,
    state,
    updateDeal,
  } = useControlRoomStore();
  const deal = state.deals.find((item) => item.id === dealId);
  const activities = deal ? state.dealActivities[deal.id] ?? [] : [];
  const notes = deal ? state.dealNotes[deal.id] ?? [] : [];
  const [editDeal, setEditDeal] = useState<Deal | null>(null);
  const [activityDeal, setActivityDeal] = useState<Deal | null>(null);
  const [noteDeal, setNoteDeal] = useState<Deal | null>(null);
  const [wonDeal, setWonDeal] = useState<Deal | null>(null);
  const [lostDeal, setLostDeal] = useState<Deal | null>(null);

  if (!deal) {
    if (!hydrated) {
      return null;
    }

    return (
      <PageNotFoundState
        title="Deal not found"
        description="This CRM deal is not available in the current frontend state."
        onAction={() => router.push("/crm/deals")}
        actionLabel="Back to Deals"
      />
    );
  }

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        className="h-auto w-fit p-0 hover:bg-transparent hover:text-primary"
        onClick={() => router.push("/crm/deals")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Deals
      </Button>

      <PageHeader
        title={deal.dealName}
        description={`${deal.companyName} - ${formatStageLabel(deal.stage)}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setEditDeal(deal)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={() => setActivityDeal(deal)}>
              <Clock className="mr-2 h-4 w-4" />
              Schedule
            </Button>
            <Button variant="outline" onClick={() => setNoteDeal(deal)}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Note
            </Button>
            <Button variant="outline" className="text-emerald-600" onClick={() => setWonDeal(deal)}>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Won
            </Button>
            <Button variant="outline" className="text-destructive" onClick={() => setLostDeal(deal)}>
              <XCircle className="mr-2 h-4 w-4" />
              Lost
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Deal value</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">${(deal.value / 1000).toFixed(1)}k</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Owner</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">{deal.owner}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Probability</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{deal.probability}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Expected close</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {new Date(deal.expectedCloseDate).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="h-auto flex-wrap justify-start border bg-muted/50 p-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <div className="mt-6 space-y-4">
          <TabsContent value="overview" className="m-0">
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Commercial summary</CardTitle>
                  <CardDescription>
                    Core deal context and modules under discussion.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="h-4 w-4" /> Owner
                      </div>
                      <div className="mt-1 font-medium">{deal.owner}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" /> Expected close
                      </div>
                      <div className="mt-1 font-medium">
                        {new Date(deal.expectedCloseDate).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <DollarSign className="h-4 w-4" /> Pipeline value
                      </div>
                      <div className="mt-1 font-medium">${deal.value.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Stage</div>
                      <div className="mt-1">
                        <StatusBadge status={deal.stage} className="w-fit" />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Tag className="h-4 w-4 text-primary" /> Interested modules
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {deal.modulesInterested.map((module) => (
                        <Badge
                          key={module}
                          variant="secondary"
                          className="border-primary/20 bg-primary/5"
                        >
                          {module}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Deal controls</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" onClick={() => setActivityDeal(deal)}>
                    <Clock className="mr-2 h-4 w-4" /> Schedule next action
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setNoteDeal(deal)}>
                    <MessageSquare className="mr-2 h-4 w-4" /> Add note
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-emerald-600" onClick={() => setWonDeal(deal)}>
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Mark won
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-destructive" onClick={() => setLostDeal(deal)}>
                    <XCircle className="mr-2 h-4 w-4" /> Mark lost
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-destructive"
                    onClick={() => {
                      deleteDeal(deal.id);
                      toast.success("Deal deleted");
                      router.push("/crm/deals");
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete deal
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="m-0">
            <Card>
              <CardHeader>
                <CardTitle>Activity timeline</CardTitle>
                <CardDescription>
                  Every scheduled or completed action for this deal.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {activities.length > 0 ? (
                  activities.map((activity) => (
                    <div key={activity.id} className="rounded-xl border p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="font-medium">{activity.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {activity.description}
                          </div>
                        </div>
                        <StatusBadge status={activity.status} className="w-fit" />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span>{activity.type}</span>
                        <span>Owner: {activity.owner}</span>
                        {activity.dueDate ? <span>Due: {activity.dueDate}</span> : null}
                        <span>{new Date(activity.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                    No deal activity has been recorded yet.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="m-0">
            <Card>
              <CardHeader>
                <CardTitle>Internal notes</CardTitle>
                <CardDescription>
                  Sales context captured against this commercial record.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {notes.length > 0 ? (
                  notes.map((note) => (
                    <div key={note.id} className="rounded-xl border p-4">
                      <p className="text-sm">{note.content}</p>
                      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{note.author}</span>
                        <span>{new Date(note.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                    No internal notes saved yet for this deal.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      <EditDealModal
        deal={editDeal}
        open={!!editDeal}
        onOpenChange={(value) => !value && setEditDeal(null)}
        onSuccess={(updatedDeal) => updateDeal(updatedDeal.id, updatedDeal)}
      />

      <ActivityModal
        deal={activityDeal}
        open={!!activityDeal}
        onOpenChange={(value) => !value && setActivityDeal(null)}
        onSuccess={(activity) => {
          if (!activityDeal) return;
          addDealActivity(activityDeal.id, activity);
        }}
      />

      <NoteModal
        deal={noteDeal}
        open={!!noteDeal}
        onOpenChange={(value) => !value && setNoteDeal(null)}
        onSuccess={(note) => {
          if (!noteDeal) return;
          addDealNote(noteDeal.id, note, noteDeal.owner);
        }}
      />

      <MarkWonModal
        deal={wonDeal}
        open={!!wonDeal}
        onOpenChange={(value) => !value && setWonDeal(null)}
        onSuccess={(targetDeal) => {
          const result = markDealWon(targetDeal.id);
          const companyName = result?.company?.companyName ?? targetDeal.companyName;
          if (result?.subscription) {
            toast.success("Customer records updated", {
              description: `${companyName} now appears in Companies, Billing, and onboarding.`,
            });
          }
        }}
      />

      <MarkLostModal
        deal={lostDeal}
        open={!!lostDeal}
        onOpenChange={(value) => !value && setLostDeal(null)}
        onSuccess={(updatedDeal) => updateDeal(updatedDeal.id, updatedDeal)}
      />
    </div>
  );
}
