
'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Subscription } from "@/lib/types/subscription";

export const UpgradeDowngradeModal = ({ subscription, isOpen, onClose }: { subscription: Subscription | null, isOpen: boolean, onClose: () => void }) => {
    if (!subscription) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Upgrade/Downgrade Subscription</DialogTitle>
                    <DialogDescription>Change the plan, adjust users, or add modules.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="plan" className="text-right">Plan</Label>
                        <Select defaultValue={subscription.plan}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Starter">Starter</SelectItem>
                                <SelectItem value="Pro">Pro</SelectItem>
                                <SelectItem value="Enterprise">Enterprise</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="users" className="text-right">Users Limit</Label>
                        <Input id="users" type="number" defaultValue={subscription.usersLimit} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="modules" className="text-right">Modules</Label>
                        <Input id="modules" defaultValue={subscription.modules.join(", ")} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button>Update Subscription</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
