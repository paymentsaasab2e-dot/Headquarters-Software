"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Deal, DealStage } from "@/lib/types/deal";
import { DealCard } from "./deal-card";

interface PipelineColumnProps {
  stageId: DealStage;
  title: string;
  deals: Deal[];
  onViewDeal: (deal: Deal) => void;
  onEdit?: (deal: Deal) => void;
  onSchedule?: (deal: Deal) => void;
  onNote?: (deal: Deal) => void;
  onWon?: (deal: Deal) => void;
  onLost?: (deal: Deal) => void;
  onDelete?: (deal: Deal) => void;
}

export function PipelineColumn({ stageId, title, deals, onViewDeal, onEdit, onSchedule, onNote, onWon, onLost, onDelete }: PipelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stageId,
    data: {
      type: "Column",
      stage: stageId,
    },
  });

  const dealIds = deals.map(d => d.id);
  const totalValue = deals.reduce((sum, deal) => sum + deal.value, 0);

  return (
    <div className="flex flex-col w-[300px] shrink-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <h2 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">{title}</h2>
        <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
                ${(totalValue / 1000).toFixed(1)}k
            </span>
            <span className="text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                {deals.length}
            </span>
        </div>
      </div>
      
      <div 
        ref={setNodeRef}
        className={`flex-1 min-h-[500px] rounded-lg p-3 transition-colors ${isOver ? 'bg-muted/80 ring-2 ring-primary/20' : 'bg-muted/40'}`}
      >
        <SortableContext items={dealIds} strategy={verticalListSortingStrategy}>
          {deals.map(deal => (
            <DealCard 
                key={deal.id} 
                deal={deal} 
                onClick={() => onViewDeal(deal)} 
                onEdit={onEdit}
                onSchedule={onSchedule}
                onNote={onNote}
                onWon={onWon}
                onLost={onLost}
                onDelete={onDelete}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
