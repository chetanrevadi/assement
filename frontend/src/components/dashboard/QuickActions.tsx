"use client";

import Link from "next/link";
import { Plus, Sparkles, Library, Upload } from "lucide-react";

const actions = [
  {
    id: "quick-action-create",
    href: "/forms/create?tab=manual",
    label: "Create Form",
    description: "Build a form manually with drag-and-drop",
    icon: Plus,
    className: "gradient-primary text-white",
  },
  {
    id: "quick-action-ai",
    href: "/forms/create?tab=ai",
    label: "Generate with AI",
    description: "Describe your form and let AI build it",
    icon: Sparkles,
    className: "bg-gradient-to-br from-violet-600 to-purple-600 text-white",
  },
  {
    id: "quick-action-template",
    href: "/templates",
    label: "Use Template",
    description: "Start from a pre-built template",
    icon: Library,
    className: "bg-gradient-to-br from-slate-600 to-slate-700 dark:from-slate-700 dark:to-slate-800 text-white",
  },
];

export function QuickActions() {
  return (
    <div>
      <h2 className="text-sm font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
        Quick Actions
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.id}
              id={action.id}
              href={action.href}
              className={`flex items-center gap-4 p-5 rounded-2xl transition-all hover:scale-[1.02] hover:shadow-lg ${action.className}`}
            >
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-sm">{action.label}</p>
                <p className="text-xs opacity-80 mt-0.5">{action.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
