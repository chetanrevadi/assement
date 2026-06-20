"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { formsApi } from "@/lib/api";
import type { Form } from "@/lib/types";
import { useFormBuilderStore } from "@/lib/store/formBuilder";
import { ManualFormBuilder } from "@/components/forms/ManualFormBuilder";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import Link from "next/link";
import { Eye, Clock, BarChart3 } from "lucide-react";

export default function EditFormPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { setSchema } = useFormBuilderStore();
  const [form, setForm] = useState<Form | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const data = await formsApi.get(id);
        setForm(data);
        if (data.schema) {
          setSchema(data.schema);
        }
      } catch {
        toast.error("Form not found");
        router.push("/forms");
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [id]);

  if (loading) {
    return (
      <AdminShell title="Edit Form">
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      title={form?.name || "Edit Form"}
      subtitle={`v${form?.current_version} · ${form?.status}`}
    >
      <div className="animate-fade-in">
        {/* Top Actions */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1" />
          <Link
            href={`/forms/${id}/preview`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-sm transition-colors"
          >
            <Eye className="w-4 h-4" /> Preview
          </Link>
          <Link
            href={`/forms/${id}/versions`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-sm transition-colors"
          >
            <Clock className="w-4 h-4" /> Versions
          </Link>
          <Link
            href={`/forms/${id}/analytics`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-sm transition-colors"
          >
            <BarChart3 className="w-4 h-4" /> Analytics
          </Link>
        </div>
        <ManualFormBuilder formId={id} initialForm={form} />
      </div>
    </AdminShell>
  );
}
