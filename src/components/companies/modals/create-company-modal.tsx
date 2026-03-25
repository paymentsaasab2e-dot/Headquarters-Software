"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Company, SubscriptionStatus } from "@/lib/types/company";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Building2, User, CreditCard, LayoutGrid } from "lucide-react";

interface CreateCompanyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (company: Company) => void;
}

const steps = [
    { id: 'basic', title: 'Basic Info', icon: <Building2 className="h-4 w-4" /> },
    { id: 'contact', title: 'Contact', icon: <User className="h-4 w-4" /> },
    { id: 'plan', title: 'Plan & Billing', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'modules', title: 'Modules', icon: <LayoutGrid className="h-4 w-4" /> }
];

const availableModules = [
    "Recruitment", "Employee Management", "Payroll", "LMS", "Analytics", "Job Portal", "Time & Attendance", "Expense Management"
];

export function CreateCompanyModal({ isOpen, onClose, onSuccess }: CreateCompanyModalProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [companyName, setCompanyName] = useState("");
    const [workspace, setWorkspace] = useState("");
    const [industry, setIndustry] = useState("");
    const [country, setCountry] = useState("");

    const [contactName, setContactName] = useState("");
    const [contactEmail, setContactEmail] = useState("");
    const [contactPhone, setContactPhone] = useState("");

    const [plan, setPlan] = useState("");
    const [billingCycle, setBillingCycle] = useState("MONTHLY");
    const [trialDays, setTrialDays] = useState("14");

    const [selectedModules, setSelectedModules] = useState<string[]>([]);

    const handleNameChange = (val: string) => {
        setCompanyName(val);
        setWorkspace(val.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''));
    };

    const toggleModule = (mod: string) => {
        setSelectedModules(prev => 
            prev.includes(mod) ? prev.filter(m => m !== mod) : [...prev, mod]
        );
    };

    const handleNext = () => {
        if (currentStep < steps.length - 1) setCurrentStep(c => c + 1);
    };

    const handlePrev = () => {
        if (currentStep > 0) setCurrentStep(c => c - 1);
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        // Simulate API
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const newCompany: Company = {
            id: `comp-${Math.floor(Math.random() * 10000)}`,
            companyName,
            workspace,
            industry,
            country,
            companySize: "1-50",
            contactName,
            contactEmail,
            contactPhone,
            plan,
            activeModules: selectedModules,
            usersCount: 1,
            subscriptionStatus: "TRIAL" as SubscriptionStatus,
            renewalDate: new Date(Date.now() + parseInt(trialDays) * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
            healthScore: 100
        };

        toast.success("Company Created", { description: `${companyName} tenant has been provisioned.` });
        onSuccess(newCompany);
        setIsSubmitting(false);
        resetForm();
    };

    const resetForm = () => {
        setCurrentStep(0);
        setCompanyName(""); setWorkspace(""); setIndustry(""); setCountry("");
        setContactName(""); setContactEmail(""); setContactPhone("");
        setPlan(""); setBillingCycle("MONTHLY"); setTrialDays("14");
        setSelectedModules([]);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && resetForm()}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4">
                    <DialogTitle>Create New Company</DialogTitle>
                    <DialogDescription>Provision a new SaaS tenant and subscription.</DialogDescription>
                </DialogHeader>

                <div className="flex border-b">
                    {steps.map((step, idx) => (
                        <div 
                            key={step.id} 
                            className={`flex flex-1 items-center justify-center gap-2 py-3 text-sm font-medium border-b-2 
                                ${currentStep === idx ? 'border-primary text-primary' : 
                                  currentStep > idx ? 'border-primary/30 text-primary/70' : 'border-transparent text-muted-foreground'}`}
                        >
                            {step.icon}
                            <span className="hidden sm:inline">{step.title}</span>
                        </div>
                    ))}
                </div>

                <ScrollArea className="h-[400px] p-6 pt-4">
                    {/* STEP 1: BASIC INFO */}
                    {currentStep === 0 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="space-y-2">
                                <Label>Company Name <span className="text-destructive">*</span></Label>
                                <Input value={companyName} onChange={e => handleNameChange(e.target.value)} placeholder="Acme Corp" />
                            </div>
                            <div className="space-y-2">
                                <Label>Workspace Slug <span className="text-destructive">*</span></Label>
                                <div className="flex bg-muted rounded-md overflow-hidden">
                                    <span className="px-3 py-2 text-sm text-muted-foreground border-r bg-muted/50">
                                        https://
                                    </span>
                                    <Input 
                                        value={workspace} 
                                        onChange={e => setWorkspace(e.target.value)} 
                                        className="rounded-l-none border-0 focus-visible:ring-0 shadow-none bg-background" 
                                    />
                                    <span className="px-3 py-2 text-sm text-muted-foreground border-l bg-muted/50">
                                        .saasa.app
                                    </span>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Industry</Label>
                                    <Select value={industry} onValueChange={(v) => setIndustry(v as string)}>
                                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Technology">Technology</SelectItem>
                                            <SelectItem value="Healthcare">Healthcare</SelectItem>
                                            <SelectItem value="Finance">Finance</SelectItem>
                                            <SelectItem value="Retail">Retail</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Country</Label>
                                    <Select value={country} onValueChange={(v) => setCountry(v as string)}>
                                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="United States">United States</SelectItem>
                                            <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                                            <SelectItem value="Canada">Canada</SelectItem>
                                            <SelectItem value="Australia">Australia</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: CONTACT */}
                    {currentStep === 1 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="space-y-2">
                                <Label>Primary Contact Name <span className="text-destructive">*</span></Label>
                                <Input value={contactName} onChange={e => setContactName(e.target.value)} placeholder="Jane Doe" />
                            </div>
                            <div className="space-y-2">
                                <Label>Email Address <span className="text-destructive">*</span></Label>
                                <Input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="jane@acmecorp.com" />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone Number</Label>
                                <Input value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+1 (555) 000-0000" />
                            </div>
                        </div>
                    )}

                    {/* STEP 3: PLAN */}
                    {currentStep === 2 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <div className="space-y-2">
                                <Label>Subscription Plan <span className="text-destructive">*</span></Label>
                                <Select value={plan} onValueChange={(v) => setPlan(v as string)}>
                                    <SelectTrigger><SelectValue placeholder="Select Plan" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Starter">Starter</SelectItem>
                                        <SelectItem value="Growth">Growth</SelectItem>
                                        <SelectItem value="Enterprise">Enterprise</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Billing Cycle <span className="text-destructive">*</span></Label>
                                    <Select value={billingCycle} onValueChange={(v) => setBillingCycle(v as string)}>
                                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="MONTHLY">Monthly</SelectItem>
                                            <SelectItem value="YEARLY">Yearly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Trial Days</Label>
                                    <Input type="number" value={trialDays} onChange={e => setTrialDays(e.target.value)} min="0" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: MODULES */}
                    {currentStep === 3 && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                            <p className="text-sm text-muted-foreground mb-4">Select the modules to provision for this tenant.</p>
                            <div className="grid grid-cols-2 gap-3">
                                {availableModules.map(mod => (
                                    <div 
                                        key={mod} 
                                        className={`flex items-start space-x-3 space-y-0 rounded-md border p-4 cursor-pointer transition-colors
                                            ${selectedModules.includes(mod) ? 'bg-primary/5 border-primary' : 'hover:bg-muted'}`}
                                        onClick={() => toggleModule(mod)}
                                    >
                                        <Checkbox checked={selectedModules.includes(mod)} onCheckedChange={() => toggleModule(mod)} />
                                        <div className="space-y-1 leading-none">
                                            <Label className="cursor-pointer">{mod}</Label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </ScrollArea>

                <Separator />
                
                <DialogFooter className="p-6 pt-4 flex sm:justify-between items-center w-full">
                    <Button variant="outline" onClick={handlePrev} disabled={currentStep === 0 || isSubmitting}>
                        Back
                    </Button>
                    {currentStep < steps.length - 1 ? (
                        <Button onClick={handleNext} disabled={isSubmitting}>
                            Continue
                        </Button>
                    ) : (
                        <Button onClick={handleSubmit} disabled={isSubmitting || !companyName || !workspace || !plan}>
                            {isSubmitting ? "Provisioning..." : "Create Tenant"}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
