"use client";

import { useFormBuilderStore } from "@/lib/store/formBuilder";
import type { FormField } from "@/lib/types";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";

export function FieldConfigPanel() {
  const { schema, selectedFieldId, selectedSectionId, updateField, selectField } = useFormBuilderStore();

  // Find the selected field
  const section = schema.sections.find((s) => s.id === selectedSectionId);
  const field = section?.fields.find((f) => f.id === selectedFieldId);

  if (!field || !section) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 flex flex-col items-center justify-center text-center min-h-48">
        <div className="text-3xl mb-2">⚙️</div>
        <p className="text-sm font-medium">No field selected</p>
        <p className="text-xs text-[var(--muted-foreground)] mt-1">Click on a field to configure it</p>
      </div>
    );
  }

  const update = (updates: Partial<FormField>) => updateField(section.id!, field.id, updates);
  const updateValidation = (key: string, value: unknown) =>
    update({ validation: { ...field.validation, [key]: value } });

  const hasOptions = field.type === "dropdown" || field.type === "checkbox";
  const options = field.validation?.options || [];

  return (
    <div className="rounded-2xl border border-[var(--primary)]/30 bg-[var(--card)] overflow-hidden animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--primary)]/5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">Field Config</p>
          <p className="text-sm font-medium mt-0.5">{field.label}</p>
        </div>
        <button
          onClick={() => selectField(null)}
          className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto max-h-[60vh]">
        {/* Label */}
        <div>
          <Label htmlFor="config-label" className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Label</Label>
          <input
            id="config-label"
            type="text"
            value={field.label}
            onChange={(e) => update({ label: e.target.value })}
            className="mt-1.5 w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
          />
        </div>

        {/* Internal Name */}
        <div>
          <Label htmlFor="config-internal" className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Internal Name</Label>
          <input
            id="config-internal"
            type="text"
            value={field.internal_name || ""}
            onChange={(e) => update({ internal_name: e.target.value })}
            className="mt-1.5 w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
            placeholder="field_name_snake_case"
          />
        </div>

        {/* Placeholder */}
        {!["file", "checkbox"].includes(field.type) && (
          <div>
            <Label htmlFor="config-placeholder" className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Placeholder</Label>
            <input
              id="config-placeholder"
              type="text"
              value={field.placeholder || ""}
              onChange={(e) => update({ placeholder: e.target.value })}
              className="mt-1.5 w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
              placeholder="Helpful hint text..."
            />
          </div>
        )}

        {/* Description */}
        <div>
          <Label htmlFor="config-description" className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Help Text</Label>
          <textarea
            id="config-description"
            value={field.description || ""}
            onChange={(e) => update({ description: e.target.value })}
            rows={2}
            className="mt-1.5 w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all resize-none"
            placeholder="Optional help text for users..."
          />
        </div>

        {/* Required Toggle */}
        <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-[var(--muted)]/50">
          <Label htmlFor="config-required" className="text-sm font-medium cursor-pointer">Required Field</Label>
          <Switch
            id="config-required"
            checked={field.required}
            onCheckedChange={(v) => update({ required: v })}
          />
        </div>

        {/* Dropdown/Checkbox Options */}
        {hasOptions && (
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Options</Label>
            <div className="mt-2 space-y-1.5">
              {options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const newOpts = [...options];
                      newOpts[i] = e.target.value;
                      updateValidation("options", newOpts);
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                  <button
                    onClick={() => {
                      const newOpts = options.filter((_, idx) => idx !== i);
                      updateValidation("options", newOpts);
                    }}
                    className="p-1 rounded hover:bg-red-500/10 text-[var(--muted-foreground)] hover:text-red-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                onClick={() => updateValidation("options", [...options, `Option ${options.length + 1}`])}
                className="w-full py-1.5 text-xs rounded-lg border border-dashed border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] text-[var(--muted-foreground)] transition-colors"
              >
                + Add Option
              </button>
            </div>
          </div>
        )}

        {/* Validation Rules */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Validation Rules</p>

          {/* Text/Textarea fields */}
          {["text", "textarea", "email", "url"].includes(field.type) && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-[var(--muted-foreground)]">Min Length</label>
                <input
                  type="number"
                  value={field.validation?.min_length ?? ""}
                  onChange={(e) => updateValidation("min_length", e.target.value ? Number(e.target.value) : null)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--muted-foreground)]">Max Length</label>
                <input
                  type="number"
                  value={field.validation?.max_length ?? ""}
                  onChange={(e) => updateValidation("max_length", e.target.value ? Number(e.target.value) : null)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  placeholder="255"
                />
              </div>
            </div>
          )}

          {/* Number/Currency fields */}
          {["number", "currency"].includes(field.type) && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-[var(--muted-foreground)]">Min Value</label>
                <input
                  type="number"
                  value={field.validation?.min_value ?? ""}
                  onChange={(e) => updateValidation("min_value", e.target.value ? Number(e.target.value) : null)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--muted-foreground)]">Max Value</label>
                <input
                  type="number"
                  value={field.validation?.max_value ?? ""}
                  onChange={(e) => updateValidation("max_value", e.target.value ? Number(e.target.value) : null)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                />
              </div>
            </div>
          )}

          {/* Regex Pattern */}
          {["text", "email", "phone", "url"].includes(field.type) && (
            <div>
              <label className="text-xs text-[var(--muted-foreground)]">Regex Pattern</label>
              <input
                type="text"
                value={field.validation?.pattern ?? ""}
                onChange={(e) => updateValidation("pattern", e.target.value || null)}
                className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                placeholder="e.g. ^[A-Z]+"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
