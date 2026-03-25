"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SecuritySettings } from "@/lib/types/settings/security-settings";
import { securitySettingsData } from "@/lib/mock/settings/security-settings";

export function SecuritySettingsTab() {
  const [settings, setSettings] = useState<SecuritySettings>(securitySettingsData);

  const handleSave = () => {
    toast.success("Security settings saved successfully.");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>Configure 2FA, password rules, session timeout, and IP whitelist.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label className="text-base font-medium">Require 2FA for Admins</Label>
            <p className="text-sm text-muted-foreground">Super admins must use two-factor authentication.</p>
          </div>
          <Switch
            checked={settings.require2FAForAdmins}
            onCheckedChange={(checked) =>
              setSettings({ ...settings, require2FAForAdmins: checked })
            }
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="passwordMinLength">Password Minimum Length</Label>
            <Input
              id="passwordMinLength"
              type="number"
              min={8}
              max={32}
              value={settings.passwordMinimumLength}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  passwordMinimumLength: parseInt(e.target.value, 10) || 8,
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
            <Input
              id="sessionTimeout"
              type="number"
              min={5}
              value={settings.sessionTimeoutMinutes}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  sessionTimeoutMinutes: parseInt(e.target.value, 10) || 30,
                })
              }
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ipWhitelist">IP Whitelist</Label>
          <Textarea
            id="ipWhitelist"
            value={settings.ipWhitelist}
            onChange={(e) => setSettings({ ...settings, ipWhitelist: e.target.value })}
            placeholder="One IP or CIDR per line&#10;192.168.1.0/24&#10;10.0.0.1"
            rows={5}
            className="font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            One IP address or CIDR range per line. Leave empty to allow all IPs.
          </p>
        </div>
        <div className="pt-4">
          <Button onClick={handleSave}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}
