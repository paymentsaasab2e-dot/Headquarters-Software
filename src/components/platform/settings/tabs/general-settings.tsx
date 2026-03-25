"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GeneralSettings } from "@/lib/types/settings/general-settings";
import { generalSettingsData } from "@/lib/mock/settings/general-settings";

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
  "UTC",
];

const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY"];

export function GeneralSettingsTab() {
  const [settings, setSettings] = useState<GeneralSettings>(generalSettingsData);

  const handleSave = () => {
    setSettings(settings);
    toast.success("General settings saved successfully.");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>General Settings</CardTitle>
        <CardDescription>Configure platform name, URLs, and registration options.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="platformName">Platform Name</Label>
            <Input
              id="platformName"
              value={settings.platformName}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              placeholder="SAASA B2E"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="platformUrl">Platform URL</Label>
            <Input
              id="platformUrl"
              type="url"
              value={settings.platformUrl}
              onChange={(e) => setSettings({ ...settings, platformUrl: e.target.value })}
              placeholder="https://app.saasa.app"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="supportEmail">Support Email</Label>
          <Input
            id="supportEmail"
            type="email"
            value={settings.supportEmail}
            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            placeholder="support@saasa.app"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Default Timezone</Label>
            <Select
              value={settings.defaultTimezone}
              onValueChange={(value: string | null) =>
                setSettings({ ...settings, defaultTimezone: value ?? settings.defaultTimezone })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                {TIMEZONES.map((tz) => (
                  <SelectItem key={tz} value={tz}>
                    {tz}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Default Currency</Label>
            <Select
              value={settings.defaultCurrency}
              onValueChange={(value: string | null) =>
                setSettings({ ...settings, defaultCurrency: value ?? settings.defaultCurrency })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-4 border-t pt-6">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label className="text-base font-medium">Allow Company Registration</Label>
              <p className="text-sm text-muted-foreground">Let new companies sign up from the public registration page.</p>
            </div>
            <Switch
              checked={settings.allowCompanyRegistration}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, allowCompanyRegistration: checked })
              }
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label className="text-base font-medium">Enable Trial Accounts</Label>
              <p className="text-sm text-muted-foreground">Allow new companies to start with a trial period.</p>
            </div>
            <Switch
              checked={settings.enableTrialAccounts}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, enableTrialAccounts: checked })
              }
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label className="text-base font-medium">Enable Public Job Portal</Label>
              <p className="text-sm text-muted-foreground">Show public job listings on the platform.</p>
            </div>
            <Switch
              checked={settings.enablePublicJobPortal}
              onCheckedChange={(checked) =>
                setSettings({ ...settings, enablePublicJobPortal: checked })
              }
            />
          </div>
        </div>
        <div className="pt-4">
          <Button onClick={handleSave}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}
