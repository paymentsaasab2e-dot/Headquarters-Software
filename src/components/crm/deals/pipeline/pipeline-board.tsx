"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { toast } from "sonner";
import React from "react";

import { Deal, DealStage } from "@/lib/types/deal";
import { PipelineColumn } from "./pipeline-column";
import { DealCard } from "./deal-card";

const STAGES: { id: DealStage; label: string }[] = [
  { id: "NEW", label: "New" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "DEMO_SCHEDULED", label: "Demo Scheduled" },
  { id: "PROPOSAL_SENT", label: "Proposal Sent" },
  { id: "NEGOTIATION", label: "Negotiation" },
  { id: "CLOSED_WON", label: "Closed Won" },
  { id: "CLOSED_LOST", label: "Closed Lost" },
];

interface PipelineBoardProps {
  deals: Deal[];
  setDeals: React.Dispatch<React.SetStateAction<Deal[]>>;
  onViewDeal: (deal: Deal) => void;
  onEdit?: (deal: Deal) => void;
  onSchedule?: (deal: Deal) => void;
  onNote?: (deal: Deal) => void;
  onWon?: (deal: Deal) => void;
  onLost?: (deal: Deal) => void;
  onDelete?: (deal: Deal) => void;
}

export function PipelineBoard({ deals, setDeals, onViewDeal, onEdit, onSchedule, onNote, onWon, onLost, onDelete }: PipelineBoardProps) {
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const deal = deals.find((d) => d.id === active.id);
    if (deal) setActiveDeal(deal);
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;

    const isActiveDeal = active.data.current?.type === "Deal";
    const isOverDeal = over.data.current?.type === "Deal";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveDeal) return;

    if (activeId === overId) return;

    // Dropping a deal over another deal
    if (isOverDeal) {
      setDeals((prev) => {
        const activeIndex = prev.findIndex(t => t.id === activeId);
        const overIndex = prev.findIndex(t => t.id === overId);
        
        const activeDealObj = prev[activeIndex];
        const overDealObj = prev[overIndex];

        if (activeDealObj.stage !== overDealObj.stage) {
            const updated = [...prev];
            updated[activeIndex] = { ...activeDealObj, stage: overDealObj.stage };
            return arrayMove(updated, activeIndex, overIndex);
        }

        return arrayMove(prev, activeIndex, overIndex);
      });
    }

    // Dropping a deal over an empty column space
    if (isOverColumn) {
      setDeals((prev) => {
        const activeIndex = prev.findIndex(t => t.id === activeId);
        const stageId = overId as DealStage;
        
        if (prev[activeIndex].stage !== stageId) {
            const updated = [...prev];
            updated[activeIndex] = { ...updated[activeIndex], stage: stageId };
            return updated;
        }
        return prev;
      });
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveDeal(null);
    const { active, over } = event;
    if (!over) return;

    const activeDealId = active.id;
    const originalStage = activeDeal?.stage;
    const currentDeal = deals.find(d => d.id === activeDealId);
    
    // If the stage actually changed during the drag over logic...
    if (currentDeal && originalStage && currentDeal.stage !== originalStage) {
        toast.success(`Deal moved to ${currentDeal.stage.replace("_", " ")}`);
    }
  };

  return (
    <div className="flex gap-6 overflow-x-auto pb-4 items-start w-full">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        {STAGES.map((stage) => (
          <PipelineColumn
            key={stage.id}
            stageId={stage.id}
            title={stage.label}
            deals={deals.filter((d) => d.stage === stage.id)}
            onViewDeal={onViewDeal}
            onEdit={onEdit}
            onSchedule={onSchedule}
            onNote={onNote}
            onWon={onWon}
            onLost={onLost}
            onDelete={onDelete}
          />
        ))}

        <DragOverlay>
          {activeDeal ? (
            <DealCard deal={activeDeal} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
