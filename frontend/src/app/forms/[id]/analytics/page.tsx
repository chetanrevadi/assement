"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { analyticsApi } from "@/lib/api";
import type { FormAnalytics } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import Link from "next/link";
import { ArrowLeft, TrendingUp, Target, Clock, Brain } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend,
} from "recharts";

const COLORS = {
  primary: "#6366f1",
  success: "#22c55e",
  warning: "#f59e0b",
  danger: "#ef4444",
};

function MetricCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 card-hover">
      <div className={`inline-flex p-2 rounded-xl mb-3`} style={{ background: `${color}18` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-[var(--muted-foreground)] mt-1">{label}</p>
    </div>
  );
}

export default function FormAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.form(id)
      .then(setAnalytics)
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <AdminShell title="Analytics">
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </AdminShell>
    );
  }

  if (!analytics) return null;

  return (
    <AdminShell title={`Analytics — ${analytics.form_name}`} subtitle="Performance metrics and trends">
      <div className="animate-fade-in space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href={`/forms/${id}/edit`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Total Submissions" value={analytics.total_submissions.toLocaleString()} icon={TrendingUp} color={COLORS.primary} />
          <MetricCard label="Completion Rate" value={`${analytics.completion_rate}%`} icon={Target} color={COLORS.success} />
          <MetricCard label="Avg Processing Time" value={`${(analytics.avg_processing_time_ms / 1000).toFixed(1)}s`} icon={Clock} color={COLORS.warning} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Submission Trend */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h3 className="font-semibold mb-4">Submission Trend (30 days)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={analytics.submission_trend} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="submissions" stroke={COLORS.primary} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Accuracy Trend */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={analytics.accuracy_trend} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickFormatter={(v) => v.slice(5)} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Line type="monotone" dataKey="accuracy" stroke={COLORS.success} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Field Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[
            { title: "Most Missed Fields", fields: analytics.most_missed_fields, color: COLORS.danger },
            { title: "Most Edited Fields", fields: analytics.most_edited_fields, color: COLORS.warning },
            { title: "Frequently Empty", fields: analytics.most_missed_fields.slice().reverse(), color: COLORS.primary },
          ].map(({ title, fields, color }) => (
            <div key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
              <h3 className="font-semibold mb-3">{title}</h3>
              <div className="space-y-2">
                {fields.map((field, i) => (
                  <div key={field} className="flex items-center gap-3">
                    <span className="text-xs text-[var(--muted-foreground)] w-4">{i + 1}.</span>
                    <div className="flex-1 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${90 - i * 15}%`, background: color }}
                      />
                    </div>
                    <span className="text-xs font-mono text-[var(--muted-foreground)] truncate">{field}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
