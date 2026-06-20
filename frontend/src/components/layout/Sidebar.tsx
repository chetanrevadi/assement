"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/lib/store/ui";
import {
  LayoutDashboard,
  FileText,
  Library,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  BarChart3,
  Bot,
} from "lucide-react";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/forms", label: "Forms", icon: FileText },
  { href: "/forms/create", label: "Create Form", icon: Sparkles, highlight: true },
  { href: "/templates", label: "Templates", icon: Library },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const router = useRouter();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen flex flex-col transition-all duration-300 ease-in-out",
        "border-r",
        sidebarCollapsed ? "w-16" : "w-64",
        "bg-[var(--sidebar-bg)] border-[var(--sidebar-border)]"
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-[var(--sidebar-border)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0 shadow-lg">
            <Bot className="w-4 h-4 text-white" />
          </div>
          {!sidebarCollapsed && (
            <div className="animate-fade-in">
              <span className="font-bold text-sm gradient-text">FormBuilder</span>
              <span className="block text-[10px] text-[var(--muted-foreground)] -mt-0.5">AI Admin Portal</span>
            </div>
          )}
        </div>
        <button
          onClick={toggleSidebar}
          className={cn(
            "ml-auto p-1.5 rounded-md hover:bg-[var(--sidebar-item-hover)] transition-colors text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
            sidebarCollapsed && "mx-auto ml-auto"
          )}
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-[var(--sidebar-item-active)] text-[var(--sidebar-item-active-text)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-item-hover)] hover:text-[var(--foreground)]",
                item.highlight && !isActive && "border border-dashed border-[var(--border)]",
                sidebarCollapsed && "justify-center px-2"
              )}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon className={cn("w-5 h-5 flex-shrink-0", item.highlight && "text-[var(--primary)]")} />
              {!sidebarCollapsed && <span className="animate-fade-in">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
