"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  BellRing,
  Mail,
  PauseCircle,
  PlayCircle,
  Plus,
  Send,
  Smartphone,
  Workflow,
} from "lucide-react";

import { useControlRoomStore } from "@/lib/control-room-store";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export default function NotificationCenterPage() {
  const {
    addNotificationQueueItem,
    addNotificationTemplate,
    state,
    updateChannelRule,
    updateNotificationQueueItem,
    updateNotificationTemplate,
  } = useControlRoomStore();
  const templates = state.notificationTemplates;
  const queue = state.notificationQueue;
  const rules = state.channelRules;
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [audience, setAudience] = useState("");
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState<"EMAIL" | "WHATSAPP" | "PUSH" | "IN_APP">("EMAIL");

  const activeTemplates = templates.filter((template) => template.status === "active").length;
  const queuedMessages = queue.filter((item) => item.status === "queued").length;
  const failedMessages = queue.filter((item) => item.status === "failed").length;
  const pausedChannels = rules.filter((rule) => rule.status === "paused").length;

  const sortedQueue = useMemo(
    () => [...queue].sort((left, right) => (left.triggeredAt < right.triggeredAt ? 1 : -1)),
    [queue]
  );

  const createTemplate = () => {
    if (!templateName.trim() || !audience.trim() || !message.trim()) {
      toast.error("Complete the template name, audience, and message body.");
      return;
    }

    addNotificationTemplate({
      id: `tmpl-${Date.now()}`,
      name: templateName.trim(),
      audience: audience.trim(),
      channel,
      status: "draft",
      lastUpdated: "2026-03-30",
    });

    setTemplateName("");
    setAudience("");
    setMessage("");
    setChannel("EMAIL");
    setIsTemplateOpen(false);
    toast.success("Notification template created");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Control Center"
        description="Manage outbound templates, channel rules, queue health, and operator-triggered communication from one platform surface."
        action={
          <Button onClick={() => setIsTemplateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Template
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Active templates" value={activeTemplates} icon={<Mail className="h-4 w-4" />} description="Across all channels" />
        <StatCard title="Queued sends" value={queuedMessages} icon={<Workflow className="h-4 w-4" />} description="Awaiting dispatch" />
        <StatCard title="Failed sends" value={failedMessages} icon={<BellRing className="h-4 w-4" />} description="Needs channel review" />
        <StatCard title="Paused channels" value={pausedChannels} icon={<PauseCircle className="h-4 w-4" />} description="Currently rate-limited" />
      </div>

      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="queue">Delivery Queue</TabsTrigger>
          <TabsTrigger value="rules">Channel Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <SectionCard
            title="Outbound templates"
            description="Keep platform reminders, billing nudges, implementation notices, and compliance alerts ready to send."
          >
            <div className="space-y-3">
              {templates.map((template) => (
                <div key={template.id} className="flex flex-col gap-3 rounded-xl border px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">{template.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {template.channel} - {template.audience} - updated {template.lastUpdated}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={template.status} className="w-fit" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateNotificationTemplate(template.id, {
                          status: template.status === "paused" ? "active" : "paused",
                          lastUpdated: "2026-03-30",
                        });
                        toast.success(
                          template.status === "paused" ? "Template resumed" : "Template paused",
                          { description: template.name }
                        );
                      }}
                    >
                      {template.status === "paused" ? "Resume" : "Pause"}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        addNotificationQueueItem({
                          id: `queue-${Date.now()}`,
                          title: template.name,
                          channel: template.channel,
                          status: "queued",
                          audience: template.audience,
                          triggeredAt: "2026-03-30 09:30",
                        });
                        toast.success("Test send queued", {
                          description: template.name,
                        });
                      }}
                    >
                      Test Send
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="queue">
          <SectionCard
            title="Delivery queue"
            description="A frontend-only queue view so support, billing, and operations teams can reason about outbound load."
          >
            <div className="space-y-3">
              {sortedQueue.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 rounded-xl border px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {item.channel} - {item.audience} - triggered {item.triggeredAt}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} className="w-fit" />
                    {item.status === "failed" ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          updateNotificationQueueItem(item.id, {
                            status: "queued",
                            triggeredAt: "2026-03-30 09:32",
                          });
                          toast.success("Queue item retried");
                        }}
                      >
                        Retry
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="rules">
          <SectionCard
            title="Channel rules"
            description="Control throttling, quiet hours, and channel-level pause behavior without backend delivery engines yet."
          >
            <div className="grid gap-4 xl:grid-cols-3">
              {rules.map((rule) => (
                <div key={rule.id} className="rounded-xl border p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-medium">{rule.channel}</div>
                      <div className="text-sm text-muted-foreground">
                        Quiet hours {rule.quietHours}
                      </div>
                    </div>
                    <StatusBadge status={rule.status} className="w-fit" />
                  </div>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Daily limit</span>
                      <span className="font-medium">{rule.dailyLimit.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Failure rate</span>
                      <span className="font-medium">{rule.failureRate}%</span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateChannelRule(rule.id, {
                          status: rule.status === "paused" ? "active" : "paused",
                        });
                        toast.success(
                          rule.status === "paused" ? "Channel resumed" : "Channel paused",
                          { description: rule.channel }
                        );
                      }}
                    >
                      {rule.status === "paused" ? (
                        <>
                          <PlayCircle className="mr-2 h-4 w-4" />
                          Resume
                        </>
                      ) : (
                        <>
                          <PauseCircle className="mr-2 h-4 w-4" />
                          Pause
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        toast.success("Rule test sent", {
                          description: `${rule.channel} delivery rule validated locally.`,
                        });
                      }}
                    >
                      <Send className="mr-2 h-4 w-4" />
                      Test
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>

      <Dialog open={isTemplateOpen} onOpenChange={setIsTemplateOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Create notification template</DialogTitle>
            <DialogDescription>
              Add a reusable communication shell for billing, implementation, compliance, or customer success workflows.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="template-name">Template name</Label>
              <Input
                id="template-name"
                value={templateName}
                onChange={(event) => setTemplateName(event.target.value)}
                placeholder="Renewal risk escalation"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="template-audience">Audience</Label>
                <Input
                  id="template-audience"
                  value={audience}
                  onChange={(event) => setAudience(event.target.value)}
                  placeholder="Finance contacts"
                />
              </div>
              <div className="space-y-2">
                <Label>Channel</Label>
                <Select value={channel} onValueChange={(value) => setChannel(value as "EMAIL" | "WHATSAPP" | "PUSH" | "IN_APP")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select channel" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EMAIL">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </div>
                    </SelectItem>
                    <SelectItem value="WHATSAPP">
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4" />
                        WhatsApp
                      </div>
                    </SelectItem>
                    <SelectItem value="PUSH">Push</SelectItem>
                    <SelectItem value="IN_APP">In-app</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-body">Message body</Label>
              <Textarea
                id="template-body"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={5}
                placeholder="Hello {{owner_name}}, your subscription renewal is due in 7 days..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTemplateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={createTemplate}>Create Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
