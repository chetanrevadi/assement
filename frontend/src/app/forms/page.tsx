"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import { formsApi } from "@/lib/api";
import type { Form } from "@/lib/types";
import { RecentFormsTable } from "@/components/dashboard/RecentFormsTable";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Plus, Sparkles, Search } from "lucide-react";
import toast from "react-hot-toast";

export default function FormsPage() {
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchForms = async () => {
    setLoading(true);
    try {
      const data = await formsApi.list({ page, page_size: 20, status: status || undefined, search: search || undefined });
      setForms(data.items);
      setTotal(data.total);
    } catch {
      toast.error("Failed to load forms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchForms(); }, [page, status]);
  useEffect(() => {
    const t = setTimeout(fetchForms, 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <AdminShell title="Forms" subtitle={`${total} total forms`}>
      <div className="space-y-4 animate-fade-in">
        {/* Toolbar */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex-1 relative min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
            <input
              type="text"
              id="forms-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search forms..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all"
            />
          </div>

          <select
            id="forms-status-filter"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>

          <Link
            href="/forms/create?tab=ai"
            id="forms-create-ai"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium"
          >
            <Sparkles className="w-4 h-4" /> AI Builder
          </Link>
          <Link
            href="/forms/create?tab=manual"
            id="forms-create-manual"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-primary text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Create Form
          </Link>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          ) : (
            <RecentFormsTable forms={forms} onRefresh={fetchForms} />
          )}
        </div>
      </div>
    </AdminShell>
  );
}
