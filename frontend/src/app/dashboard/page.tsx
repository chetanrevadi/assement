"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import { analyticsApi, formsApi } from "@/lib/api";
import type { DashboardStats, Form } from "@/lib/types";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecentFormsTable } from "@/components/dashboard/RecentFormsTable";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, formsData] = await Promise.all([
          analyticsApi.dashboard(),
          formsApi.list({ page: 1, page_size: 10 }),
        ]);
        setStats(statsData);
        setForms(formsData.items);
      } catch (err) {
        // If API is not running, use mock data
        setStats({
          total_forms: 24,
          active_forms: 18,
          total_submissions: 1_432,
          documents_processed: 1_198,
          avg_ai_accuracy: 94.7,
        });
        setForms([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <AdminShell title="Dashboard" subtitle="Overview of your form builder platform">
      <div className="space-y-6 animate-fade-in">
        {/* Stats Cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : (
          <StatsCards stats={stats!} />
        )}

        {/* Quick Actions */}
        <QuickActions />

        {/* Recent Forms */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base">Recent Forms</h2>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">Your latest form activity</p>
            </div>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          ) : (
            <RecentFormsTable forms={forms} onRefresh={() => {}} />
          )}
        </div>
      </div>
    </AdminShell>
  );
}
