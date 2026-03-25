"use client";

import { useState, useEffect } from "react";
import { PlatformModule, ModuleStatus, PricingType } from "@/lib/types/module";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Edit, X } from "lucide-react";
import { toast } from "sonner";

interface EditModuleModalProps {
    isOpen: boolean;
    onClose: () => void;
    module: PlatformModule | null;
    onSuccess?: (module: PlatformModule) => void;
}

const CATEGORIES = ["Recruitment", "HRMS", "Payroll", "AI", "Analytics", "Integrations", "Other"];

export function EditModuleModal({ isOpen, onClose, module, onSuccess }: EditModuleModalProps) {
    const [name, setName] = useState("");
    const [code, setCode] = useState("");
    const [category, setCategory] = useState("HRMS");
    const [description, setDescription] = useState("");
    const [pricingType, setPricingType] = useState<PricingType>("CORE");
    const [status, setStatus] = useState<ModuleStatus>("ACTIVE");
    const [defaultEnabled, setDefaultEnabled] = useState(true);
    
    // Feature flags
    const [features, setFeatures] = useState<string[]>([]);
    const [featureInput, setFeatureInput] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (module && isOpen) {
            setName(module.name);
            setCode(module.code);
            setCategory(module.category || "HRMS");
            setDescription(module.description);
            setPricingType(module.pricingType);
            setStatus(module.status);
            setDefaultEnabled(module.defaultEnabled);
            setFeatures(module.features || []);
        }
    }, [module, isOpen]);

    // Auto-uppercase and format code
    const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCode(e.target.value.toUpperCase().replace(/\s+/g, "_"));
    };

    const addFeature = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && featureInput.trim()) {
            e.preventDefault();
            if (!features.includes(featureInput.trim())) {
                setFeatures([...features, featureInput.trim()]);
            }
            setFeatureInput("");
        }
    };

    const removeFeature = (index: number) => {
        setFeatures(features.filter((_, i) => i !== index));
    };

    const handleClose = () => {
        setFeatureInput("");
        onClose();
    };

    const handleSubmit = async () => {
        if (!name || !code || !description || !module) {
            toast.error("Please fill in all required fields (Name, Code, Description).");
            return;
        }

        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 800));

        const updatedModule: PlatformModule = {
            ...module,
            name,
            code,
            description,
            category,
            pricingType,
            status,
            defaultEnabled,
            features,
        };

        toast.success("Module updated successfully");
        if (onSuccess) onSuccess(updatedModule);
        setIsSubmitting(false);
        handleClose();
    };

    if (!module) return null;

    return (
        <Dialog open={isOpen} onOpenChange={o => !o && handleClose()}>
            <DialogContent className="max-w-xl p-0 overflow-hidden max-h-[95vh] flex flex-col">
                <DialogHeader className="px-6 pt-6 pb-4 shrink-0 border-b">
                    <DialogTitle className="flex items-center gap-2">
                        <Edit className="h-5 w-5" /> Edit Platform Module
                    </DialogTitle>
                    <DialogDescription>
                        Modify configuration for <strong>{module.code}</strong>.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    <div className="space-y-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label>Module Name <span className="text-destructive">*</span></Label>
                                <Input value={name} onChange={e => setName(e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Code <span className="text-destructive">*</span></Label>
                                <Input value={code} onChange={handleCodeChange} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label>Category</Label>
                                <Select value={category} onValueChange={(val) => setCategory(val || "HRMS")}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Pricing Type</Label>
                                <Select value={pricingType} onValueChange={(val) => setPricingType(val as PricingType)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="CORE">Core (Included)</SelectItem>
                                        <SelectItem value="ADDON">Add-on (Optional)</SelectItem>
                                        <SelectItem value="ENTERPRISE">Enterprise (Restricted)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Description <span className="text-destructive">*</span></Label>
                            <Textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} />
                        </div>

                        <div className="grid grid-cols-2 gap-4 p-4 rounded-lg border bg-muted/20">
                            <div className="flex items-center justify-between">
                                <Label className="flex flex-col gap-1 cursor-pointer" htmlFor="edit-status-toggle">
                                    <span>Active Status</span>
                                    <span className="font-normal text-xs text-muted-foreground">Is this module active globally?</span>
                                </Label>
                                <Switch id="edit-status-toggle" checked={status === "ACTIVE"} onCheckedChange={(c) => setStatus(c ? "ACTIVE" : "INACTIVE")} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label className="flex flex-col gap-1 cursor-pointer" htmlFor="edit-default-toggle">
                                    <span>Default Enabled</span>
                                    <span className="font-normal text-xs text-muted-foreground">Auto-enable for all new tenants?</span>
                                </Label>
                                <Switch id="edit-default-toggle" checked={defaultEnabled} onCheckedChange={setDefaultEnabled} />
                            </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t">
                            <Label>Feature Flags</Label>
                            <p className="text-xs text-muted-foreground mb-2">Define specific granular features within this module. Press enter to add.</p>
                            <Input
                                placeholder="Type a feature and press Enter"
                                value={featureInput}
                                onChange={e => setFeatureInput(e.target.value)}
                                onKeyDown={addFeature}
                            />
                            {features.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {features.map((f, i) => (
                                        <Badge key={i} variant="secondary" className="pl-2 pr-1 py-1 flex items-center gap-1">
                                            {f}
                                            <button onClick={() => removeFeature(i)} className="text-muted-foreground hover:text-foreground rounded-full hover:bg-muted ml-1 p-0.5">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </ScrollArea>

                <DialogFooter className="px-6 py-4 border-t shrink-0">
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
