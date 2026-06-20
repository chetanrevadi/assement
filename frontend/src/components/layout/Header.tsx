"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Bell, Search, Plus } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store/auth";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center gap-4 px-6 border-b bg-[var(--background)]/90 backdrop-blur-sm border-[var(--border)]">
      {/* Page Title */}
      <div className="flex-1 min-w-0">
        {title && (
          <div>
            <h1 className="text-lg font-semibold truncate">{title}</h1>
            {subtitle && (
              <p className="text-xs text-[var(--muted-foreground)]">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-lg hover:bg-[var(--muted)] transition-colors text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          aria-label="Toggle theme"
          id="theme-toggle"
        >
          {mounted ? (
            theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )
          ) : (
            <Sun className="w-4 h-4 opacity-0" />
          )}
        </button>

        {/* Notification Bell */}
        <button
          className="p-2 rounded-lg hover:bg-[var(--muted)] transition-colors text-[var(--muted-foreground)] hover:text-[var(--foreground)] relative"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
        </button>

        {/* Create Form Quick Action */}
        <Link
          href="/forms/create"
          id="header-create-form"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:block">New Form</span>
        </Link>

        {/* User Avatar */}
        <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
          {user?.full_name?.[0] || user?.email?.[0] || "A"}
        </div>
      </div>
    </header>
  );
}
