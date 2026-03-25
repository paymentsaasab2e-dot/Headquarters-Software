"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { NotificationSettings } from "@/lib/types/settings/notification-settings";
import { notificationSettingsData } from "@/lib/mock/settings/notification-settings";

export function NotificationSettingsTab() {
  const [settings, setSettings] = useState<NotificationSettings>(notificationSettingsData);

  const handleSave = () => {
    toast.success("Notification settings saved successfully.");
  };

  const toggles: { key: keyof NotificationSettings; label: string; description: string }[] = [
    { key: "emailNotifications", label: "Email Notifications", description: "Send email notifications for important events." },
    { key: "systemNotifications", label: "System Notifications", description: "Show in-app system notifications." },
    { key: "billingAlerts", label: "Billing Alerts", description: "Notify when payments fail or invoices are overdue." },
    { key: "subscriptionRenewalAlerts", label: "Subscription Renewal Alerts", description: "Remind before subscriptions renew." },
    { key: "supportTicketAlerts", label: "Support Ticket Alerts", description: "Notify when new support tickets are created or updated." },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notification Settings</CardTitle>
        <CardDescription>Configure which notifications super admins receive.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {toggles.map(({ key, label, description }) => (
          <div
            key={key}
            className="flex items-center justify-between rounded-lg border p-4"
          >
            <div>
              <Label className="text-base font-medium">{label}</Label>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <Switch
              checked={settings[key]}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, [key]: checked })
              }
            />
          </div>
        ))}
        <div className="pt-4">
          <Button onClick={handleSave}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}
