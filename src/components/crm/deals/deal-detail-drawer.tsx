"use client";

import { Deal } from "@/lib/types/deal";
import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit,
  ExternalLink,
  MessageSquare,
  Tag,
  User,
} from "lucide-react";

import {
  DealActivityRecord,
  DealNoteRecord,
} from "@/lib/control-room-store";

interface DealDetailDrawerProps {
  deal: Deal | null;
  isOpen: boolean;
  onClose: () => void;
  activities?: DealActivityRecord[];
  notes?: DealNoteRecord[];
  onEdit?: (deal: Deal) => void;
  onSchedule?: (deal: Deal) => void;
  onNote?: (deal: Deal) => void;
  onWon?: (deal: Deal) => void;
  onLost?: (deal: Deal) => void;
  onDelete?: (deal: Deal) => void;
  onOpenFullPage?: (deal: Deal) => void;
}

function formatStageLabel(stage: string) {
  return stage.replace(/_/g, " ");
}

export function DealDetailDrawer({
  deal,
  isOpen,
  onClose,
  activities = [],
  notes = [],
  onEdit,
  onSchedule,
  onNote,
  onWon,
  onLost,
  onOpenFullPage,
}: DealDetailDrawerProps) {
  if (!deal) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex h-full w-full flex-col border-l bg-background/95 p-0 shadow-2xl backdrop-blur-sm sm:max-w-[640px] sm:w-[640px]">
        <div className="sticky top-0 z-10 flex shrink-0 flex-col gap-4 border-b bg-background p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <StatusBadge status={deal.stage} className="w-fit" />
                {deal.priority ? (
                  <Badge variant="secondary" className="uppercase">
                    {deal.priority} priority
                  </Badge>
                ) : null}
              </div>
              <SheetTitle className="truncate text-2xl font-bold tracking-tight">
                {deal.dealName}
              </SheetTitle>
              <div className="mt-1 font-medium text-muted-foreground">
                {deal.companyName}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-2xl font-bold text-foreground">
                ${(deal.value / 1000).toFixed(1)}k
              </div>
              <div className="text-sm font-medium text-muted-foreground">Deal Value</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => onEdit?.(deal)}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </Button>
            <Button variant="outline" size="sm" onClick={() => onSchedule?.(deal)}>
              <Clock className="mr-2 h-4 w-4" /> Schedule
            </Button>
            <Button variant="outline" size="sm" onClick={() => onNote?.(deal)}>
              <MessageSquare className="mr-2 h-4 w-4" /> Note
            </Button>
            {onOpenFullPage ? (
              <Button variant="outline" size="sm" onClick={() => onOpenFullPage(deal)}>
                <ExternalLink className="mr-2 h-4 w-4" /> Open full page
              </Button>
            ) : null}
            <div className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              className="border-emerald-200 text-emerald-600 hover:bg-emerald-50"
              onClick={() => onWon?.(deal)}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Won
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-destructive/20 text-destructive hover:bg-destructive/10"
              onClick={() => onLost?.(deal)}
            >
              Lost
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <Tabs defaultValue="overview" className="w-full">
            <div className="sticky top-0 z-10 border-b bg-background/80 px-6 py-2 backdrop-blur-md">
              <TabsList className="grid w-full grid-cols-4 bg-muted/50">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6">
              <TabsContent value="overview" className="mt-0 space-y-8">
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <User className="h-4 w-4 text-primary/60" /> Deal Owner
                    </div>
                    <div className="flex items-center gap-2 rounded-md border border-border/50 bg-secondary/30 p-2 text-sm font-medium">
                      <Avatar className="h-6 w-6 border border-border">
                        <AvatarImage
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${deal.owner}`}
                        />
                        <AvatarFallback>{deal.owner.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {deal.owner}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Calendar className="h-4 w-4 text-primary/60" /> Expected Close
                    </div>
                    <div className="flex items-center rounded-md border border-border/50 bg-secondary/30 p-2.5 text-sm font-medium">
                      {new Date(deal.expectedCloseDate).toLocaleDateString(undefined, {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <Calendar className="h-4 w-4 text-primary/60" /> Created At
                    </div>
                    <div className="flex items-center rounded-md border border-border/50 bg-secondary/30 p-2.5 text-sm text-foreground/80">
                      {new Date(deal.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-sm font-medium text-muted-foreground">Stage</div>
                    <div className="rounded-md border border-border/50 bg-secondary/30 p-2.5 text-sm font-medium">
                      {formatStageLabel(deal.stage)}
                    </div>
                  </div>
                </div>

                <Separator className="bg-border/60" />

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <Tag className="h-4 w-4 text-primary" /> Products & Modules
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {deal.modulesInterested?.length > 0 ? (
                      deal.modulesInterested.map((module) => (
                        <Badge
                          key={module}
                          variant="secondary"
                          className="border-primary/20 bg-primary/5 px-3 py-1 font-medium shadow-sm"
                        >
                          {module}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm italic text-muted-foreground">
                        No modules selected.
                      </span>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="timeline" className="mt-0">
                {activities.length > 0 ? (
                  <div className="space-y-4">
                    {activities.map((activity) => (
                      <div key={activity.id} className="rounded-xl border p-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="font-medium">{activity.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {activity.description}
                            </div>
                          </div>
                          <div className="space-y-2 text-right">
                            <StatusBadge status={activity.status} className="w-fit" />
                            <div className="text-xs text-muted-foreground">
                              {new Date(activity.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <span>{activity.type}</span>
                          <span>Owner: {activity.owner}</span>
                          {activity.dueDate ? <span>Due: {activity.dueDate}</span> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                    No activity has been recorded for this deal yet. Schedule the next action to populate the timeline.
                  </div>
                )}
              </TabsContent>

              <TabsContent value="notes" className="mt-0">
                <div className="flex flex-col gap-4">
                  {notes.length > 0 ? (
                    notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg border bg-muted/20 p-4 text-sm"
                      >
                        <p>{note.content}</p>
                        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{note.author}</span>
                          <span>{new Date(note.createdAt).toLocaleString()}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
                      No notes saved yet for this deal.
                    </div>
                  )}
                  <Button
                    variant="outline"
                    className="mt-2 w-full border-dashed py-8"
                    onClick={() => onNote?.(deal)}
                  >
                    <MessageSquare className="mr-2 h-4 w-4" /> Add a new note
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="tasks" className="mt-0">
                <div className="space-y-3">
                  <div className="rounded-lg border bg-card p-3">
                    <h4 className="text-sm font-semibold">Close next stakeholder loop</h4>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Use the schedule action to add the next commercial step and keep this deal moving.
                    </p>
                  </div>
                  <Button variant="outline" className="mt-4 w-full" onClick={() => onSchedule?.(deal)}>
                    <Clock className="mr-2 h-4 w-4" /> Schedule Next Action
                  </Button>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
