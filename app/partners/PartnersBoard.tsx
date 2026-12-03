"use client";

import { useEffect, useState } from "react";
import { Building2, Plus } from "lucide-react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DraggableAttributes,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Partner } from "@/lib/partners/partnersStore";
import { SECTION_BUTTON_CLASS, SectionHeader } from "@/components/layout/SectionHeader";
import { PartnerCard } from "./PartnerCard";
import { CreatePartnerForm } from "./CreatePartnerForm";
import { reorderPartnersAction } from "./actions";

export type DragHandleProps = {
  attributes: DraggableAttributes;
  listeners: SyntheticListenerMap | undefined;
};

/** 거래처 카드: 큰 화면에서 한 줄에 3장 (회사 차량은 오른쪽에 따로 구역을 둔다). */
const CARD_GRID_CLASS = "grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3";

export function PartnersBoard({ partners: initialPartners }: { partners: Partner[] }) {
  const [partners, setPartners] = useState(initialPartners);
  const [isAdding, setIsAdding] = useState(false);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPartners(initialPartners);
  }, [initialPartners]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragStart(event: DragStartEvent) {
    const partner = partners.find((p) => p.id === event.active.id);
    setActiveLabel(partner?.companyName ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveLabel(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = partners.findIndex((p) => p.id === active.id);
    const newIndex = partners.findIndex((p) => p.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const previousPartners = partners;
    const reordered = arrayMove(partners, oldIndex, newIndex);
    setPartners(reordered);
    setErrorMessage(null);

    try {
      await reorderPartnersAction(reordered.map((p) => p.id));
    } catch {
      setPartners(previousPartners);
      setErrorMessage("거래처 순서 변경에 실패했습니다.");
    }
  }

  return (
    <section aria-label="거래처" className="min-w-0">
      <SectionHeader icon={Building2} title="거래처" count={partners.length}>
        {!isAdding ? (
          <button type="button" onClick={() => setIsAdding(true)} className={SECTION_BUTTON_CLASS}>
            <Plus size={14} aria-hidden="true" />새 거래처
          </button>
        ) : null}
      </SectionHeader>

      {errorMessage ? (
        <p role="alert" className="mb-3 text-sm text-danger">
          {errorMessage}
        </p>
      ) : null}

      {isAdding ? <CreatePartnerForm onClose={() => setIsAdding(false)} /> : null}

      {partners.length === 0 ? (
        <p className="text-sm text-muted">등록된 회사가 없습니다.</p>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveLabel(null)}
        >
          <SortableContext items={partners.map((p) => p.id)} strategy={rectSortingStrategy}>
            <div className={CARD_GRID_CLASS}>
              {partners.map((partner) => (
                <SortablePartnerCard key={partner.id} partner={partner} />
              ))}
            </div>
          </SortableContext>

          <DragOverlay>
            {activeLabel ? (
              <div className="rounded-2xl border border-accent bg-surface px-4 py-3 text-sm font-medium text-foreground shadow-lg">
                {activeLabel}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </section>
  );
}

function SortablePartnerCard({ partner }: { partner: Partner }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: partner.id,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const dragHandleProps: DragHandleProps = { attributes, listeners };

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? "opacity-50" : ""}>
      <PartnerCard partner={partner} dragHandleProps={dragHandleProps} />
    </div>
  );
}
