"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ManualFormBuilder } from "@/components/forms/ManualFormBuilder";
import { AIFormBuilder } from "@/components/forms/AIFormBuilder";
import { Wrench, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function CreateFormContent() {
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") === "ai" ? "ai" : "manual";

  return (
    <AdminShell title="Create Form" subtitle="Build a new form manually or generate one with AI">
      <div className="animate-fade-in">
        <Tabs defaultValue={defaultTab} className="space-y-6">
          <TabsList className="bg-[var(--card)] border border-[var(--border)] p-1 rounded-xl h-auto gap-1">
            <TabsTrigger
              id="tab-manual"
              value="manual"
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white transition-all"
            >
              <Wrench className="w-4 h-4" />
              Manual Builder
            </TabsTrigger>
            <TabsTrigger
              id="tab-ai"
              value="ai"
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-purple-600 data-[state=active]:text-white transition-all"
            >
              <Sparkles className="w-4 h-4" />
              AI Builder
            </TabsTrigger>
          </TabsList>

          <TabsContent value="manual" className="mt-0">
            <ManualFormBuilder />
          </TabsContent>

          <TabsContent value="ai" className="mt-0">
            <AIFormBuilder />
          </TabsContent>
        </Tabs>
      </div>
    </AdminShell>
  );
}

export default function CreateFormPage() {
  return (
    <Suspense fallback={<AdminShell title="Create Form"><Skeleton className="h-96 rounded-2xl" /></AdminShell>}>
      <CreateFormContent />
    </Suspense>
  );
}
