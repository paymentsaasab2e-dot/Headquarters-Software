'use client'

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Subscription } from "@/lib/types/subscription";

export const UpgradeDowngradeModal = ({ subscription, isOpen, onClose, onConfirm }: { subscription: Subscription | null, isOpen: boolean, onClose: () => void, onConfirm?: (id: string, updates: Partial<Subscription>) => void }) => {
    const [plan, setPlan] = useState("");
    const [usersLimit, setUsersLimit] = useState("");
    const [modules, setModules] = useState("");

    useEffect(() => {
        if (subscription && isOpen) {
            setPlan(subscription.plan);
            setUsersLimit(subscription.usersLimit.toString());
            setModules(subscription.modules.join(", "));
        }
    }, [subscription, isOpen]);

    if (!subscription) return null;

    const handleConfirm = () => {
        if (onConfirm) {
            onConfirm(subscription.id, {
                plan,
                usersLimit: parseInt(usersLimit) || 0,
                modules: modules.split(',').map(m => m.trim()).filter(m => m !== '')
            });
        }
        onClose();
    };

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
                        <Select value={plan} onValueChange={(val) => { if (val) setPlan(val) }}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Starter">Starter</SelectItem>
                                <SelectItem value="Growth">Growth</SelectItem>
                                <SelectItem value="Enterprise">Enterprise</SelectItem>
                                <SelectItem value="Pro">Pro</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="users" className="text-right">Users Limit</Label>
                        <Input id="users" type="number" value={usersLimit} onChange={(e) => setUsersLimit(e.target.value)} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="modules" className="text-right">Modules</Label>
                        <Input id="modules" value={modules} onChange={(e) => setModules(e.target.value)} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleConfirm}>Update Subscription</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
