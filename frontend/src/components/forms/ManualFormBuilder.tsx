"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFormBuilderStore } from "@/lib/store/formBuilder";
import { formsApi } from "@/lib/api";
import type { Form } from "@/lib/types";
import toast from "react-hot-toast";
import { FieldCanvas } from "./FieldCanvas";
import { FieldConfigPanel } from "./FieldConfigPanel";
import { FormPreviewPanel } from "./FormPreviewPanel";
import { FieldTypePicker } from "./FieldTypePicker";
import { Save, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ManualFormBuilderProps {
  formId?: string;
  initialForm?: Form | null;
}

export function ManualFormBuilder({ formId, initialForm }: ManualFormBuilderProps = {}) {
  const router = useRouter();
  const { schema, isDirty, setFormName, setFormDescription, addSection, reset } = useFormBuilderStore();
  const [showPreview, setShowPreview] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!schema.form_name.trim()) {
      toast.error("Please enter a form name");
      return;
    }
    if (schema.sections.length === 0) {
      toast.error("Please add at least one section");
      return;
    }
    setSaving(true);
    try {
      if (formId) {
        // Update existing form
        await formsApi.update(formId, {
          name: schema.form_name,
          description: schema.description,
          schema,
          change_summary: "Updated via builder",
        });
        toast.success("Form updated!");
      } else {
        // Create new form
        const form = await formsApi.create({
          name: schema.form_name,
          description: schema.description,
          schema,
        });
        toast.success("Form saved successfully!");
        reset();
        router.push(`/forms/${form.id}/edit`);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save form");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-200px)]">
      {/* Left: Builder Canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Form Header Fields */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 mb-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              Form Name
            </label>
            <input
              id="form-name-input"
              type="text"
              value={schema.form_name}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Enter form name..."
              className="w-full text-2xl font-bold bg-transparent border-none outline-none placeholder-[var(--muted-foreground)]/50 focus:ring-0"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
              Description
            </label>
            <input
              id="form-description-input"
              type="text"
              value={schema.description || ""}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Optional description..."
              className="w-full text-sm bg-transparent border-none outline-none text-[var(--muted-foreground)] placeholder-[var(--muted-foreground)]/50 focus:ring-0"
            />
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-2 pt-2 border-t border-[var(--border)]">
            <button
              id="add-section-btn"
              onClick={() => addSection()}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border border-[var(--border)] hover:bg-[var(--muted)] transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Section
            </button>
            <div className="flex-1" />
            <button
              id="toggle-preview-btn"
              onClick={() => setShowPreview(!showPreview)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                showPreview ? "bg-[var(--muted)] text-[var(--foreground)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              )}
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showPreview ? "Hide Preview" : "Show Preview"}
            </button>
            <button
              id="save-form-btn"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold gradient-primary text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? (
                <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
              ) : (
                <><Save className="w-4 h-4" /> Save Form</>
              )}
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-y-auto">
          <FieldCanvas />
        </div>
      </div>

      {/* Right: Config Panel OR Preview */}
      <div className="w-80 xl:w-96 flex-shrink-0 flex flex-col gap-4 overflow-hidden">
        <FieldTypePicker />
        <div className="flex-1 overflow-y-auto">
          <FieldConfigPanel />
        </div>
        {showPreview && (
          <div className="h-72 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            <div className="px-4 py-3 border-b border-[var(--border)] flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
              <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Live Preview</span>
            </div>
            <div className="p-4 overflow-y-auto">
              <FormPreviewPanel schema={schema} compact />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
