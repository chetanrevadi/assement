"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { formsApi } from "@/lib/api";
import type { Form } from "@/lib/types";
import { FormPreviewPanel } from "@/components/forms/FormPreviewPanel";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import { Monitor, Smartphone, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ViewMode = "desktop" | "mobile";

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<Form | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");

  useEffect(() => {
    formsApi.get(id)
      .then(setForm)
      .catch(() => toast.error("Failed to load form"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AdminShell title="Form Preview" subtitle={form?.name || ""}>
      <div className="animate-fade-in space-y-4">
        {/* Controls */}
        <div className="flex items-center gap-3">
          <Link
            href={`/forms/${id}/edit`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Editor
          </Link>
          <div className="flex-1" />
          <div className="flex rounded-xl border border-[var(--border)] overflow-hidden">
            {(["desktop", "mobile"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                id={`preview-${mode}`}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors",
                  viewMode === mode
                    ? "bg-[var(--primary)] text-white"
                    : "hover:bg-[var(--muted)] text-[var(--muted-foreground)]"
                )}
              >
                {mode === "desktop" ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
          <span className="text-xs text-[var(--muted-foreground)] px-3 py-2 rounded-xl bg-[var(--muted)]">
            v{form?.current_version}
          </span>
        </div>

        {/* Preview Frame */}
        <div className="flex justify-center">
          <div
            className={cn(
              "border border-[var(--border)] rounded-2xl bg-[var(--card)] transition-all duration-500 overflow-hidden shadow-xl",
              viewMode === "mobile" ? "w-96" : "w-full max-w-3xl"
            )}
          >
            {/* Browser Bar */}
            <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--muted)]/30 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="flex-1 mx-4 px-3 py-1 rounded-full bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--muted-foreground)] truncate">
                formbuilder.ai/forms/{id}/submit
              </div>
            </div>

            {/* Form Content */}
            <div className="p-8 max-h-[70vh] overflow-y-auto">
              {loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-48 rounded-xl" />
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 rounded-xl" />
                  ))}
                </div>
              ) : form?.schema ? (
                <FormPreviewPanel schema={form.schema} />
              ) : (
                <div className="text-center py-12 text-[var(--muted-foreground)]">
                  <p>No form schema available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
