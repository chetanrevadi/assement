"use client";

import type { DashboardStats } from "@/lib/types";
import { FileText, CheckCircle, Send, FileSearch, Brain } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardsProps {
  stats: DashboardStats;
}

const statConfig = [
  {
    key: "total_forms" as keyof DashboardStats,
    label: "Total Forms",
    icon: FileText,
    color: "from-violet-500 to-indigo-500",
    lightBg: "bg-violet-500/10",
    iconColor: "text-violet-500",
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: "active_forms" as keyof DashboardStats,
    label: "Active Forms",
    icon: CheckCircle,
    color: "from-emerald-500 to-teal-500",
    lightBg: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: "total_submissions" as keyof DashboardStats,
    label: "Total Submissions",
    icon: Send,
    color: "from-blue-500 to-cyan-500",
    lightBg: "bg-blue-500/10",
    iconColor: "text-blue-500",
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: "documents_processed" as keyof DashboardStats,
    label: "Docs Processed",
    icon: FileSearch,
    color: "from-orange-500 to-amber-500",
    lightBg: "bg-orange-500/10",
    iconColor: "text-orange-500",
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: "avg_ai_accuracy" as keyof DashboardStats,
    label: "AI Accuracy",
    icon: Brain,
    color: "from-pink-500 to-rose-500",
    lightBg: "bg-pink-500/10",
    iconColor: "text-pink-500",
    format: (v: number) => `${v.toFixed(1)}%`,
  },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {statConfig.map((config, idx) => {
        const value = stats[config.key] as number;
        const Icon = config.icon;
        return (
          <div
            key={config.key}
            className={cn(
              "relative rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 overflow-hidden card-hover animate-fade-in"
            )}
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            {/* Background gradient blob */}
            <div className={cn("absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-10 blur-xl bg-gradient-to-br", config.color)} />

            <div className={cn("inline-flex p-2 rounded-xl mb-3", config.lightBg)}>
              <Icon className={cn("w-5 h-5", config.iconColor)} />
            </div>

            <p className="text-2xl font-bold tracking-tight">{config.format(value)}</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">{config.label}</p>
          </div>
        );
      })}
    </div>
  );
}
