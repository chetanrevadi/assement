"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import { analyticsApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth";
import type { AuditLog } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Shield, User, FileText, Settings, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const ACTION_COLORS: Record<string, string> = {
  "user.login": "text-emerald-400 bg-emerald-500/10",
  "user.logout": "text-gray-400 bg-gray-500/10",
  "form.create": "text-blue-400 bg-blue-500/10",
  "form.update": "text-yellow-400 bg-yellow-500/10",
  "form.delete": "text-red-400 bg-red-500/10",
  "form.clone": "text-violet-400 bg-violet-500/10",
  "form.restore": "text-orange-400 bg-orange-500/10",
};

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.auditLogs()
      .then(setAuditLogs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Settings" subtitle="Account, security, and activity">
      <div className="animate-fade-in space-y-6 max-w-4xl">
        {/* Profile Card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center gap-2 mb-5">
            <User className="w-5 h-5 text-[var(--primary)]" />
            <h2 className="font-semibold">Profile</h2>
          </div>
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {user?.full_name?.[0] || user?.email?.[0] || "A"}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-lg">{user?.full_name || "Administrator"}</p>
              <p className="text-[var(--muted-foreground)]">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--primary)]/10 text-[var(--primary)]">
                  {user?.role?.replace("_", " ").toUpperCase()}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center gap-2 mb-5">
            <Shield className="w-5 h-5 text-[var(--primary)]" />
            <h2 className="font-semibold">Security</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Authentication", value: "JWT Token", icon: "🔐" },
              { label: "Last Login", value: user?.last_login ? formatDistanceToNow(new Date(user.last_login), { addSuffix: true }) : "N/A", icon: "⏱️" },
              { label: "Account Created", value: user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A", icon: "📅" },
              { label: "2FA", value: "Not Configured", icon: "📱" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--muted)]/30">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-xs text-[var(--muted-foreground)]">{item.label}</p>
                  <p className="text-sm font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Role Permissions Card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center gap-2 mb-5">
            <Settings className="w-5 h-5 text-[var(--primary)]" />
            <h2 className="font-semibold">Role-Based Access Control</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="text-left py-2 px-3 text-xs text-[var(--muted-foreground)] font-semibold uppercase">Permission</th>
                  {["Super Admin", "Admin", "Editor", "Viewer"].map((r) => (
                    <th key={r} className="text-center py-2 px-3 text-xs text-[var(--muted-foreground)] font-semibold uppercase">{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {[
                  ["Create Forms", true, true, true, false],
                  ["Edit Forms", true, true, true, false],
                  ["Delete Forms", true, true, false, false],
                  ["View Analytics", true, true, true, true],
                  ["Manage Users", true, true, false, false],
                  ["View Audit Logs", true, true, false, false],
                  ["AI Form Generation", true, true, true, false],
                ].map(([perm, ...values]) => (
                  <tr key={perm as string} className="hover:bg-[var(--muted)]/20">
                    <td className="py-2.5 px-3">{perm}</td>
                    {(values as boolean[]).map((v, i) => (
                      <td key={i} className="text-center py-2.5 px-3">
                        {v ? "✅" : "❌"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--border)] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[var(--primary)]" />
            <h2 className="font-semibold">Activity Log</h2>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="py-12 text-center text-[var(--muted-foreground)]">
              <Activity className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No activity yet</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {auditLogs.slice(0, 20).map((log) => {
                const colorClass = ACTION_COLORS[log.action] || "text-gray-400 bg-gray-500/10";
                return (
                  <div key={log.id} className="flex items-center gap-4 px-6 py-3 hover:bg-[var(--muted)]/20 transition-colors">
                    <span className={cn("px-2 py-0.5 rounded-md text-xs font-mono font-medium", colorClass)}>
                      {log.action}
                    </span>
                    <span className="text-sm text-[var(--muted-foreground)] flex-1 truncate">
                      {log.resource_type} {log.resource_id ? `#${log.resource_id.slice(0, 8)}` : ""}
                    </span>
                    {log.ip_address && (
                      <span className="text-xs font-mono text-[var(--muted-foreground)]">{log.ip_address}</span>
                    )}
                    <span className="text-xs text-[var(--muted-foreground)] flex-shrink-0">
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
