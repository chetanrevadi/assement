"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { formsApi } from "@/lib/api";
import type { FormVersion } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import toast from "react-hot-toast";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function VersionsPage() {
  const { id } = useParams<{ id: string }>();
  const [versions, setVersions] = useState<FormVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);

  const fetchVersions = async () => {
    try {
      const data = await formsApi.getVersions(id);
      setVersions(data);
    } catch {
      toast.error("Failed to load versions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVersions(); }, [id]);

  const handleRestore = async (versionId: string, versionNumber: string) => {
    if (!confirm(`Restore version ${versionNumber}? A new version will be created.`)) return;
    setRestoring(versionId);
    try {
      await formsApi.restoreVersion(id, versionId);
      toast.success(`Restored to v${versionNumber}`);
      fetchVersions();
    } catch {
      toast.error("Failed to restore version");
    } finally {
      setRestoring(null);
    }
  };

  return (
    <AdminShell title="Version History" subtitle="View and restore previous versions of your form">
      <div className="animate-fade-in space-y-4">
        <div className="flex items-center gap-3">
          <Link
            href={`/forms/${id}/edit`}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Editor
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
          ) : versions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Clock className="w-12 h-12 text-[var(--muted-foreground)] mb-4" />
              <p className="font-semibold">No versions yet</p>
              <p className="text-sm text-[var(--muted-foreground)]">Save the form to create version history</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {versions.map((version, i) => (
                <div
                  key={version.id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-[var(--muted)]/20 transition-colors"
                >
                  {/* Timeline indicator */}
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-3 h-3 rounded-full ${i === 0 ? "bg-[var(--primary)]" : "bg-[var(--muted-foreground)]"}`} />
                    {i < versions.length - 1 && <div className="w-px h-full bg-[var(--border)] flex-1 mt-1" />}
                  </div>

                  {/* Version info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-sm">v{version.version_number}</span>
                      {i === 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--primary)]/10 text-[var(--primary)] font-medium">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {version.change_summary || "No description"}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1">
                      {formatDistanceToNow(new Date(version.created_at), { addSuffix: true })}
                    </p>
                  </div>

                  {/* Field count */}
                  <div className="text-center">
                    <p className="text-sm font-semibold">
                      {(version.schema as any)?.sections?.reduce((acc: number, s: any) => acc + s.fields.length, 0) || 0}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">fields</p>
                  </div>

                  {/* Restore button */}
                  {i !== 0 && (
                    <button
                      id={`restore-v${version.version_number}`}
                      onClick={() => handleRestore(version.id, version.version_number)}
                      disabled={restoring === version.id}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] text-sm transition-all disabled:opacity-50"
                    >
                      <RotateCcw className={`w-4 h-4 ${restoring === version.id ? "animate-spin" : ""}`} />
                      Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
