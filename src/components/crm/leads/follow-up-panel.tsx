import { CalendarCheck, Clock, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface FollowUpPanelProps {
    nextFollowUp: string;
    owner: string;
    onUpdate?: () => void;
}

export function FollowUpPanel({ nextFollowUp, owner, onUpdate }: FollowUpPanelProps) {
    const followUpDate = new Date(nextFollowUp);
    const isOverdue = followUpDate < new Date();

    // Format nicely
    const formattedDate = followUpDate.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });

    const formattedTime = followUpDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit'
    });

    return (
        <Card className={isOverdue ? "border-destructive/50 shadow-sm" : ""}>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <CalendarCheck className="h-5 w-5 text-primary" />
                        Next Follow-up
                    </CardTitle>
                    {isOverdue && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-destructive bg-destructive/10 px-2 py-1 rounded-full">
                            <Clock className="w-3 h-3" /> Overdue
                        </span>
                    )}
                </div>
                <CardDescription>
                    Scheduled reminder for next touchpoint
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="bg-muted/40 p-4 rounded-md border border-border/50 space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Date:</span>
                        <span className={`text-sm font-medium ${isOverdue ? 'text-destructive' : ''}`}>{formattedDate}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Time:</span>
                        <span className="text-sm font-medium">{formattedTime}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Assigned to:</span>
                        <span className="text-sm font-medium">{owner}</span>
                    </div>
                </div>

                <div className="mt-4 flex gap-2">
                    <Button className="w-full flex-1" variant="outline" onClick={onUpdate}>
                        Reschedule
                    </Button>
                    <Button className="w-full flex-1 gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Mark Done
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
