"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Form } from "@/lib/types";
import { formsApi } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { MoreHorizontal, Edit, Copy, Trash2, Eye, BarChart3 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface RecentFormsTableProps {
  forms: Form[];
  onRefresh: () => void;
}

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    active: "badge-active",
    draft: "badge-draft",
    archived: "badge-archived",
  };
  return cn("px-2.5 py-1 rounded-full text-xs font-medium", map[status] || "badge-draft");
};

export function RecentFormsTable({ forms, onRefresh }: RecentFormsTableProps) {
  const router = useRouter();

  const handleClone = async (id: string, name: string) => {
    try {
      const cloned = await formsApi.clone(id);
      toast.success(`"${name}" cloned successfully`);
      onRefresh();
      router.push(`/forms/${cloned.id}/edit`);
    } catch {
      toast.error("Failed to clone form");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await formsApi.delete(id);
      toast.success("Form deleted");
      onRefresh();
    } catch {
      toast.error("Failed to delete form");
    }
  };

  if (forms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--muted)] flex items-center justify-center mb-4">
          <span className="text-2xl">📋</span>
        </div>
        <p className="font-semibold mb-1">No forms yet</p>
        <p className="text-sm text-[var(--muted-foreground)] mb-4">Create your first form to get started</p>
        <Link href="/forms/create" className="px-4 py-2 rounded-xl gradient-primary text-white text-sm font-medium">
          Create Form
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {["Form Name", "Created", "Updated", "Version", "Status", "Submissions", ""].map((h) => (
              <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {forms.map((form, i) => (
            <tr
              key={form.id}
              className="hover:bg-[var(--muted)]/30 transition-colors animate-fade-in"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <td className="px-6 py-4">
                <div className="font-medium">{form.name}</div>
                {form.category && <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{form.category}</div>}
              </td>
              <td className="px-6 py-4 text-[var(--muted-foreground)]">
                {formatDistanceToNow(new Date(form.created_at), { addSuffix: true })}
              </td>
              <td className="px-6 py-4 text-[var(--muted-foreground)]">
                {formatDistanceToNow(new Date(form.updated_at), { addSuffix: true })}
              </td>
              <td className="px-6 py-4">
                <span className="font-mono text-xs bg-[var(--muted)] px-2 py-1 rounded-md">
                  v{form.current_version}
                </span>
              </td>
              <td className="px-6 py-4">
                <span className={statusBadge(form.status)}>
                  {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                </span>
              </td>
              <td className="px-6 py-4 text-[var(--muted-foreground)]">
                {(form.submission_count || 0).toLocaleString()}
              </td>
              <td className="px-6 py-4">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    id={`form-actions-${form.id}`}
                    className="p-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors text-[var(--muted-foreground)]"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onClick={() => router.push(`/forms/${form.id}/edit`)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push(`/forms/${form.id}/preview`)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push(`/forms/${form.id}/analytics`)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <BarChart3 className="w-3.5 h-3.5" /> Analytics
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleClone(form.id, form.name)} className="flex items-center gap-2">
                      <Copy className="w-3.5 h-3.5" /> Clone
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => handleDelete(form.id, form.name)}
                      className="flex items-center gap-2 text-red-400 focus:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
