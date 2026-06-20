"use client";

import { useFormBuilderStore } from "@/lib/store/formBuilder";
import type { FieldType } from "@/lib/types";
import { cn } from "@/lib/utils";

export const FIELD_TYPE_CONFIG: Record<FieldType, { label: string; icon: string; bg: string }> = {
  text:     { label: "Text",      icon: "Aa",  bg: "bg-blue-500/10 text-blue-500" },
  textarea: { label: "Textarea",  icon: "¶",   bg: "bg-indigo-500/10 text-indigo-500" },
  number:   { label: "Number",    icon: "#",   bg: "bg-emerald-500/10 text-emerald-500" },
  email:    { label: "Email",     icon: "@",   bg: "bg-cyan-500/10 text-cyan-500" },
  phone:    { label: "Phone",     icon: "📞",  bg: "bg-teal-500/10 text-teal-500" },
  date:     { label: "Date",      icon: "📅",  bg: "bg-orange-500/10 text-orange-500" },
  dropdown: { label: "Dropdown",  icon: "▾",   bg: "bg-violet-500/10 text-violet-500" },
  checkbox: { label: "Checkbox",  icon: "☑",   bg: "bg-purple-500/10 text-purple-500" },
  currency: { label: "Currency",  icon: "$",   bg: "bg-yellow-500/10 text-yellow-600" },
  url:      { label: "URL",       icon: "🔗",  bg: "bg-pink-500/10 text-pink-500" },
  file:     { label: "File",      icon: "📎",  bg: "bg-rose-500/10 text-rose-500" },
};

const FIELD_TYPES: FieldType[] = [
  "text", "textarea", "number", "email", "phone", "date",
  "dropdown", "checkbox", "currency", "url", "file",
];

export function FieldTypePicker() {
  const { schema, selectedSectionId, addField } = useFormBuilderStore();

  const handleAddField = (type: FieldType) => {
    const targetSectionId = selectedSectionId || schema.sections[0]?.id;
    if (!targetSectionId) {
      // If no section exists, this is handled elsewhere
      return;
    }
    addField(targetSectionId, type);
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden flex-shrink-0">
      <div className="px-4 py-3 border-b border-[var(--border)]">
        <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Field Types</p>
        {selectedSectionId && (
          <p className="text-[10px] text-[var(--primary)] mt-0.5">Click to add to selected section</p>
        )}
      </div>
      <div className="p-3 grid grid-cols-2 gap-1.5">
        {FIELD_TYPES.map((type) => {
          const config = FIELD_TYPE_CONFIG[type];
          return (
            <button
              key={type}
              id={`add-field-${type}`}
              onClick={() => handleAddField(type)}
              disabled={!selectedSectionId && schema.sections.length === 0}
              className={cn(
                "flex items-center gap-2 p-2 rounded-lg text-xs font-medium transition-all",
                "border border-transparent hover:border-[var(--primary)]/30 hover:bg-[var(--primary)]/5",
                "disabled:opacity-40 disabled:cursor-not-allowed"
              )}
            >
              <span className={cn("w-6 h-6 rounded flex items-center justify-center text-sm flex-shrink-0", config.bg)}>
                {config.icon}
              </span>
              <span className="text-[var(--foreground)]">{config.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
