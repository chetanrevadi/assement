"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { templatesApi } from "@/lib/api";
import type { FormTemplate } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import { Library, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<string, string> = {
  HR: "bg-violet-500/10 text-violet-500",
  Healthcare: "bg-emerald-500/10 text-emerald-500",
  Finance: "bg-yellow-500/10 text-yellow-600",
  Procurement: "bg-blue-500/10 text-blue-500",
  Sales: "bg-orange-500/10 text-orange-500",
  Default: "bg-gray-500/10 text-gray-400",
};

const TEMPLATE_EMOJIS: Record<string, string> = {
  "Job Application Form": "💼",
  "Medical Intake Form": "🏥",
  "Invoice Form": "🧾",
  "Vendor Registration Form": "🤝",
  "Customer Onboarding Form": "🎯",
  "Employee Onboarding Form": "👋",
};

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [using, setUsing] = useState<string | null>(null);

  useEffect(() => {
    templatesApi.list()
      .then(setTemplates)
      .catch(() => toast.error("Failed to load templates"))
      .finally(() => setLoading(false));
  }, []);

  const handleUseTemplate = async (id: string, name: string) => {
    setUsing(id);
    try {
      const form = await templatesApi.useTemplate(id);
      toast.success(`"${name}" template applied!`);
      router.push(`/forms/${form.id}/edit`);
    } catch {
      toast.error("Failed to use template");
    } finally {
      setUsing(null);
    }
  };

  return (
    <AdminShell title="Template Library" subtitle="Start from a pre-built form template">
      <div className="animate-fade-in">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template, i) => {
              const colorClass = CATEGORY_COLORS[template.category || ""] || CATEGORY_COLORS.Default;
              const emoji = TEMPLATE_EMOJIS[template.name] || "📋";
              const fieldCount = (template.schema as any)?.sections?.reduce(
                (acc: number, s: any) => acc + (s.fields?.length || 0), 0
              ) || 0;
              const sectionCount = (template.schema as any)?.sections?.length || 0;

              return (
                <div
                  key={template.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 card-hover animate-fade-in flex flex-col"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {/* Emoji */}
                  <div className="text-4xl mb-4">{emoji}</div>

                  {/* Header */}
                  <div className="mb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold leading-tight">{template.name}</h3>
                      <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0", colorClass)}>
                        {template.category}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{template.description}</p>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 py-3 border-y border-[var(--border)] mb-4">
                    <div className="text-center">
                      <p className="text-sm font-bold">{sectionCount}</p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Sections</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold">{fieldCount}</p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Fields</p>
                    </div>
                  </div>

                  {/* Use Template Button */}
                  <button
                    id={`use-template-${template.id}`}
                    onClick={() => handleUseTemplate(template.id, template.name)}
                    disabled={using === template.id}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl gradient-primary text-white text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 mt-auto"
                  >
                    {using === template.id ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Applying...</>
                    ) : (
                      <>Use Template <ArrowRight className="w-4 h-4" /></>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
