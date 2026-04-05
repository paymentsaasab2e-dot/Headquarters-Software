"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Deal } from "@/lib/types/deal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, MoreHorizontal, Edit, CalendarClock, MessageSquare, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DealCardProps {
  deal: Deal;
  onClick?: () => void;
  onEdit?: (deal: Deal) => void;
  onSchedule?: (deal: Deal) => void;
  onNote?: (deal: Deal) => void;
  onWon?: (deal: Deal) => void;
  onLost?: (deal: Deal) => void;
  onDelete?: (deal: Deal) => void;
}

export function DealCard({ deal, onClick, onEdit, onSchedule, onNote, onWon, onLost, onDelete }: DealCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: deal.id,
    data: {
      type: "Deal",
      deal,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "High": return "border-l-destructive";
      case "Medium": return "border-l-amber-500";
      case "Low": return "border-l-emerald-500";
      default: return "border-l-transparent";
    }
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="touch-none">
      <Card 
        className={`mb-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-all relative overflow-hidden border-l-4 ${getPriorityColor(deal.priority)}`} 
        onClick={(e) => {
            // Prevent onClick from firing when dragging
            if (isDragging) return;
            onClick?.();
        }}
      >
        <CardContent className="p-4 flex flex-col gap-3">
            <div className="flex justify-between items-start gap-2">
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold text-sm leading-tight line-clamp-1 pr-6">{deal.companyName}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-1">{deal.dealName}</p>
                </div>
                <div className="flex items-center gap-2 absolute top-4 right-4 bg-card z-10 px-1">
                    <Badge variant="secondary" className="font-semibold whitespace-nowrap bg-muted">
                        ${(deal.value / 1000).toFixed(1)}k
                    </Badge>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open deal actions</span>
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenuItem onClick={() => onEdit?.(deal)}>
                                <Edit className="h-4 w-4 mr-2" /> Edit Deal
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onSchedule?.(deal)}>
                                <CalendarClock className="h-4 w-4 mr-2" /> Schedule Activity
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onNote?.(deal)}>
                                <MessageSquare className="h-4 w-4 mr-2" /> Add Note
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onWon?.(deal)}>
                                <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" /> Mark as Won
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onLost?.(deal)}>
                                <XCircle className="h-4 w-4 mr-2 text-destructive" /> Mark as Lost
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => onDelete?.(deal)} className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            
            {/* Modules Tags */}
            {deal.modulesInterested && deal.modulesInterested.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {deal.modulesInterested.slice(0, 3).map(m => (
                        <span key={m} className="text-[10px] px-1.5 py-0.5 bg-muted/60 text-muted-foreground rounded border">
                            {m}
                        </span>
                    ))}
                    {deal.modulesInterested.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-muted/60 text-muted-foreground rounded border">
                            +{deal.modulesInterested.length - 3}
                        </span>
                    )}
                </div>
            )}
            
            <div className="flex items-center justify-between mt-1 pt-3 border-t">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Avatar className="h-5 w-5">
                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${deal.owner}`} />
                        <AvatarFallback>{deal.owner.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="truncate max-w-[80px] font-medium text-foreground/80">{deal.owner}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(deal.expectedCloseDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
