"use client"

import { Deal } from "@/lib/types/deal"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Calendar, DollarSign, Edit, CheckCircle2, Clock, MapPin, MoreHorizontal, User, Tag, History, CheckSquare, MessageSquare, PhoneCall, Mail } from "lucide-react"

interface DealDetailDrawerProps {
    deal: Deal | null;
    isOpen: boolean;
    onClose: () => void;
    onEdit?: (deal: Deal) => void;
    onSchedule?: (deal: Deal) => void;
    onNote?: (deal: Deal) => void;
    onWon?: (deal: Deal) => void;
    onLost?: (deal: Deal) => void;
    onDelete?: (deal: Deal) => void;
}

export function DealDetailDrawer({ deal, isOpen, onClose, onEdit, onSchedule, onNote, onWon, onLost, onDelete }: DealDetailDrawerProps) {
    if (!deal) return null;

    return (
        <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-full sm:max-w-[600px] sm:w-[600px] p-0 flex flex-col h-full bg-background/95 backdrop-blur-sm border-l shadow-2xl">
                
                {/* Header Section */}
                <div className="p-6 border-b shrink-0 flex flex-col gap-4 bg-background z-10 sticky top-0">
                    <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                <Badge variant="outline" className="text-primary border-primary/30 uppercase text-[10px] tracking-wider select-none">
                                    {deal.stage.replace("_", " ")}
                                </Badge>
                                {deal.priority && (
                                    <Badge variant="secondary" className={`text-[10px] uppercase font-semibold ${
                                        deal.priority === 'High' ? 'bg-destructive/10 text-destructive' : 
                                        deal.priority === 'Low' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                                        'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                                    }`}>
                                        {deal.priority} Priority
                                    </Badge>
                                )}
                            </div>
                            <SheetTitle className="text-2xl font-bold truncate tracking-tight">{deal.dealName}</SheetTitle>
                            <div className="text-muted-foreground mt-1 font-medium">{deal.companyName}</div>
                        </div>
                        <div className="text-right shrink-0">
                            <div className="text-2xl font-bold text-foreground">
                                ${(deal.value / 1000).toFixed(1)}k
                            </div>
                            <div className="text-sm text-muted-foreground font-medium">Deal Value</div>
                        </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex gap-2 flex-wrap pt-2">
                        <Button variant="secondary" size="sm" onClick={() => onEdit?.(deal)}>
                            <Edit className="h-4 w-4 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => onSchedule?.(deal)}>
                            <Clock className="h-4 w-4 mr-2" /> Schedule
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => onNote?.(deal)}>
                            <MessageSquare className="h-4 w-4 mr-2" /> Note
                        </Button>
                        <div className="flex-1" />
                        <Button variant="outline" size="sm" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => onWon?.(deal)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" /> Won
                        </Button>
                        <Button variant="outline" size="sm" className="text-destructive border-destructive/20 hover:bg-destructive/10" onClick={() => onLost?.(deal)}>
                            Lost
                        </Button>
                    </div>
                </div>

                {/* Content Section */}
                <ScrollArea className="flex-1">
                    <Tabs defaultValue="overview" className="w-full">
                        <div className="px-6 py-2 border-b bg-background/50 sticky top-0 z-10 backdrop-blur-md">
                            <TabsList className="grid w-full grid-cols-4 bg-muted/50">
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                                <TabsTrigger value="notes">Notes</TabsTrigger>
                                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                            </TabsList>
                        </div>
                        
                        <div className="p-6">
                            <TabsContent value="overview" className="mt-0 space-y-8 animate-in fade-in duration-300">
                                {/* Deal Details */}
                                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                                    <div className="space-y-1.5">
                                        <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <User className="h-4 w-4 text-primary/60" /> Deal Owner
                                        </div>
                                        <div className="flex items-center gap-2 text-sm font-medium bg-secondary/30 p-2 rounded-md border border-border/50">
                                            <Avatar className="h-6 w-6 border border-border">
                                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${deal.owner}`} />
                                                <AvatarFallback>{deal.owner.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            {deal.owner}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-primary/60" /> Expected Close
                                        </div>
                                        <div className="text-sm font-medium bg-secondary/30 p-2.5 rounded-md border border-border/50 flex items-center">
                                            {new Date(deal.expectedCloseDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-primary/60" /> Created At
                                        </div>
                                        <div className="text-sm bg-secondary/30 p-2.5 rounded-md border border-border/50 text-foreground/80 flex items-center">
                                            {new Date(deal.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>

                                <Separator className="bg-border/60" />

                                {/* Modules Interested */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-base flex items-center gap-2">
                                        <Tag className="h-4 w-4 text-primary" /> Products & Modules
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {deal.modulesInterested?.length > 0 ? (
                                            deal.modulesInterested.map(module => (
                                                <Badge key={module} variant="secondary" className="px-3 py-1 font-medium shadow-sm bg-primary/5 hover:bg-primary/10 transition-colors border-primary/20">
                                                    {module}
                                                </Badge>
                                            ))
                                        ) : (
                                            <span className="text-sm text-muted-foreground italic">No modules selected.</span>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="timeline" className="mt-0">
                                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-emerald-100 text-emerald-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                            <History className="h-5 w-5" />
                                        </div>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                            <div className="flex items-center justify-between space-x-2 mb-1">
                                                <div className="font-semibold text-sm">Deal Moved to Negotiation</div>
                                                <time className="text-xs font-medium text-muted-foreground">Today</time>
                                            </div>
                                            <div className="text-sm text-slate-500">Stage changed from Proposal Sent.</div>
                                        </div>
                                    </div>
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-blue-100 text-blue-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                            <Mail className="h-5 w-5" />
                                        </div>
                                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                                            <div className="flex items-center justify-between space-x-2 mb-1">
                                                <div className="font-semibold text-sm">Proposal Email Sent</div>
                                                <time className="text-xs font-medium text-muted-foreground">2 Days Ago</time>
                                            </div>
                                            <div className="text-sm text-slate-500">Sent requested pricing quotes.</div>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="notes" className="mt-0">
                                <div className="flex flex-col gap-4">
                                    <div className="p-4 rounded-lg bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/50">
                                        <p className="text-sm text-amber-900 dark:text-amber-200">
                                            <strong>Discovery complete:</strong> Client is extremely interested in the Payroll module due to their current provider raising prices. We need to secure the demo next week.
                                        </p>
                                        <div className="text-xs text-muted-foreground mt-2 flex justify-between">
                                            <span>By {deal.owner}</span>
                                            <span>Last week</span>
                                        </div>
                                    </div>
                                    <Button variant="outline" className="w-full border-dashed py-8 mt-2" onClick={() => onNote?.(deal)}>
                                        <MessageSquare className="h-4 w-4 mr-2" /> Add a new note
                                    </Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="tasks" className="mt-0">
                                <div className="space-y-3">
                                    <div className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                                        <CheckSquare className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                                        <div>
                                            <h4 className="text-sm font-semibold line-through text-muted-foreground">Send Initial Pitch Deck</h4>
                                            <p className="text-xs text-muted-foreground mt-1">Completed by {deal.owner} on Monday</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 p-3 rounded-lg border bg-card/50 border-primary/20">
                                        <div className="h-5 w-5 shrink-0 rounded border border-primary/50 mt-0.5 flex items-center justify-center"></div>
                                        <div>
                                            <h4 className="text-sm font-semibold text-primary">Follow up on Proposal Pricing</h4>
                                            <p className="text-xs text-muted-foreground mt-1">Due Tomorrow</p>
                                        </div>
                                    </div>
                                    <Button variant="outline" className="w-full mt-4" onClick={() => onSchedule?.(deal)}>
                                        <Clock className="h-4 w-4 mr-2" /> Schedule Next Action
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
