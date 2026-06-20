"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useFormBuilderStore } from "@/lib/store/formBuilder";
import type { FormField, FormSection } from "@/lib/types";
import { GripVertical, Trash2, Settings, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { FIELD_TYPE_CONFIG } from "./FieldTypePicker";

// ─── Sortable Field Item ───────────────────────────────────────────────────────
function SortableField({
  field,
  sectionId,
  isSelected,
  onSelect,
  onDelete,
}: {
  field: FormField;
  sectionId: string;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const fieldConfig = FIELD_TYPE_CONFIG[field.type];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer",
        isSelected
          ? "border-[var(--primary)] bg-[var(--primary)]/5"
          : "border-[var(--border)] hover:border-[var(--primary)]/50 bg-[var(--background)]",
        isDragging && "opacity-50 shadow-xl"
      )}
      onClick={onSelect}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="text-[var(--muted-foreground)] opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Field Icon */}
      <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0", fieldConfig?.bg || "bg-gray-500/10")}>
        <span>{fieldConfig?.icon || "📝"}</span>
      </div>

      {/* Field Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{field.label}</span>
          {field.required && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 flex-shrink-0">Required</span>
          )}
        </div>
        <span className="text-xs text-[var(--muted-foreground)] capitalize">{field.type}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
          className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 rounded hover:bg-red-500/10 text-[var(--muted-foreground)] hover:text-red-400"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ section }: { section: FormSection }) {
  const [collapsed, setCollapsed] = useState(false);
  const {
    selectedFieldId,
    selectedSectionId,
    selectField,
    deleteField,
    reorderFields,
    addField,
    updateSection,
    deleteSection,
  } = useFormBuilderStore();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = section.fields.findIndex((f) => f.id === active.id);
    const newIndex = section.fields.findIndex((f) => f.id === over.id);
    reorderFields(section.id!, oldIndex, newIndex);
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
      {/* Section Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border)] bg-[var(--muted)]/30">
        <input
          type="text"
          value={section.title}
          onChange={(e) => updateSection(section.id!, { title: e.target.value })}
          className="flex-1 text-sm font-semibold bg-transparent border-none outline-none focus:ring-0"
          placeholder="Section Title"
          onClick={(e) => e.stopPropagation()}
        />
        <div className="flex items-center gap-1">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-[var(--muted)] text-[var(--muted-foreground)] transition-colors"
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button
            onClick={() => deleteSection(section.id!)}
            className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-[var(--muted-foreground)] transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-4 space-y-2">
          {/* Sortable Fields */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={section.fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              {section.fields.map((field) => (
                <SortableField
                  key={field.id}
                  field={field}
                  sectionId={section.id!}
                  isSelected={selectedFieldId === field.id}
                  onSelect={() => selectField(field.id, section.id)}
                  onDelete={() => deleteField(section.id!, field.id)}
                />
              ))}
            </SortableContext>
          </DndContext>

          {/* Empty state */}
          {section.fields.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-[var(--border)] rounded-xl text-center">
              <p className="text-sm text-[var(--muted-foreground)]">No fields yet</p>
              <p className="text-xs text-[var(--muted-foreground)]/60 mt-1">Pick a field type from the right panel to add it</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Field Canvas ─────────────────────────────────────────────────────────────
export function FieldCanvas() {
  const { schema, addSection } = useFormBuilderStore();

  if (schema.sections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-64 border-2 border-dashed border-[var(--border)] rounded-2xl">
        <div className="text-4xl mb-4">📋</div>
        <p className="font-semibold mb-1">Your form is empty</p>
        <p className="text-sm text-[var(--muted-foreground)] mb-4 text-center px-8">
          Start by adding a section, then drag fields from the panel on the right
        </p>
        <button
          id="canvas-add-section"
          onClick={() => addSection("Personal Information")}
          className="flex items-center gap-2 px-4 py-2 rounded-xl gradient-primary text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Add First Section
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {schema.sections.map((section) => (
        <SectionCard key={section.id} section={section} />
      ))}
    </div>
  );
}
