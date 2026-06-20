"use client";

import type { FormSchema, FormField } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FormPreviewPanelProps {
  schema: FormSchema;
  compact?: boolean;
}

function FieldPreview({ field, compact }: { field: FormField; compact?: boolean }) {
  const inputClass = cn(
    "w-full border border-[var(--border)] rounded-lg bg-[var(--background)] text-sm transition-all",
    "focus:outline-none focus:ring-2 focus:ring-[var(--primary)]",
    compact ? "px-2.5 py-1.5" : "px-3 py-2.5"
  );

  return (
    <div className={cn("space-y-1", compact ? "mb-2" : "mb-4")}>
      <label className={cn("block font-medium text-[var(--foreground)]", compact ? "text-xs" : "text-sm")}>
        {field.label}
        {field.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {field.description && !compact && (
        <p className="text-xs text-[var(--muted-foreground)]">{field.description}</p>
      )}

      {field.type === "textarea" && (
        <textarea className={inputClass} placeholder={field.placeholder} rows={compact ? 2 : 3} readOnly />
      )}
      {field.type === "dropdown" && (
        <select className={inputClass} disabled>
          <option value="">{field.placeholder || "Select an option..."}</option>
          {field.validation?.options?.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      )}
      {field.type === "checkbox" && (
        <div className="space-y-1.5">
          {(field.validation?.options || ["Option 1"]).map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-3.5 h-3.5 rounded accent-[var(--primary)]" disabled />
              <span className={compact ? "text-xs" : "text-sm"}>{opt}</span>
            </label>
          ))}
        </div>
      )}
      {field.type === "file" && (
        <div className={cn("border-2 border-dashed border-[var(--border)] rounded-lg text-center text-[var(--muted-foreground)]", compact ? "p-3 text-xs" : "p-6 text-sm")}>
          <span>📎 Drop file or click to upload</span>
        </div>
      )}
      {!["textarea", "dropdown", "checkbox", "file"].includes(field.type) && (
        <input
          type={field.type === "number" || field.type === "currency" ? "number" : field.type === "date" ? "date" : field.type === "email" ? "email" : "text"}
          className={inputClass}
          placeholder={field.placeholder}
          readOnly
        />
      )}
    </div>
  );
}

export function FormPreviewPanel({ schema, compact = false }: FormPreviewPanelProps) {
  if (!schema.sections || schema.sections.length === 0) {
    return (
      <div className="text-center py-8 text-[var(--muted-foreground)]">
        <p className={compact ? "text-xs" : "text-sm"}>Add sections and fields to preview</p>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", compact && "space-y-4")}>
      {!compact && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{schema.form_name}</h1>
          {schema.description && <p className="text-[var(--muted-foreground)] mt-1">{schema.description}</p>}
        </div>
      )}

      {schema.sections.map((section) => (
        <div key={section.id || section.title} className={cn("rounded-xl border border-[var(--border)]", compact ? "p-3" : "p-6")}>
          <h3 className={cn("font-semibold border-b border-[var(--border)] pb-2 mb-3", compact ? "text-xs" : "text-base")}>
            {section.title}
          </h3>
          {section.fields.map((field) => (
            <FieldPreview key={field.id} field={field} compact={compact} />
          ))}
          {section.fields.length === 0 && (
            <p className="text-xs text-[var(--muted-foreground)] italic">No fields in this section</p>
          )}
        </div>
      ))}

      {!compact && (
        <button className="w-full py-3 rounded-xl gradient-primary text-white font-semibold mt-4">
          Submit Form
        </button>
      )}
    </div>
  );
}
