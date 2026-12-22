"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "cn";
import { Menu, X, Bell, LogOut, ChevronRight } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface PortalShellProps {
  children: React.ReactNode;
  navItems: NavItem[];
  user: { name?: string | null; role: string };
  logoHref: string;
}

export function PortalShell({
  children,
  navItems,
  user,
  logoHref,
}: PortalShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const initial = user.name?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="min-h-screen bg-secondary/40">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-30 h-screen w-64 flex flex-col bg-white border-r border-border",
          "transition-transform duration-200 ease-in-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 bg-primary shrink-0">
          <Link
            href={logoHref}
            className="flex items-center gap-2.5"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="size-8 rounded bg-white/20 flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-base">J</span>
            </div>
            <div className="leading-tight">
              <p className="text-white font-bold text-base leading-none">JAGO</p>
              <p className="text-white/60 text-[10px] leading-none mt-0.5">
                Scholarship Portal
              </p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/70 hover:text-white p-1 rounded"
          >
            <X size={18} />
          </button>
        </div>

        {/* Ministry attribution */}
        <div className="px-4 py-2 bg-primary/5 border-b border-border shrink-0">
          <p className="text-[10px] text-muted-foreground leading-tight">
            Ministry of Tribal Affairs, Govt. of India
          </p>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {isActive && (
                  <ChevronRight size={14} className="text-primary shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User + sign out */}
        <div className="border-t border-border p-3 space-y-1 shrink-0">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted">
            <div className="size-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <span className="text-primary font-semibold text-xs">{initial}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                {user.name ?? "User"}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {user.role.replace(/_/g, " ")}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <LogOut size={14} className="shrink-0" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────── */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="sticky top-0 z-10 h-16 bg-white border-b border-border flex items-center gap-3 px-4 shadow-sm shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-muted-foreground hover:text-foreground p-1.5 -ml-1.5 rounded-lg hover:bg-muted transition-colors"
          >
            <Menu size={20} />
          </button>

          <div className="flex-1" />

          {/* Notification bell — count wired in Phase 10 */}
          <button className="relative p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors">
            <Bell size={18} />
          </button>

          {/* User chip */}
          <div className="hidden sm:flex items-center gap-2 pl-1">
            <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <span className="text-primary font-semibold text-sm">{initial}</span>
            </div>
            <div className="text-sm leading-tight">
              <p className="font-medium text-foreground">{user.name ?? "User"}</p>
              <p className="text-xs text-muted-foreground">
                {user.role.replace(/_/g, " ")}
              </p>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6">{children}</main>

        <footer className="border-t border-border bg-white px-6 py-3 text-center text-xs text-muted-foreground">
          © 2026 Ministry of Tribal Affairs, Government of India · JAGO Scholarship Portal
        </footer>
      </div>
    </div>
  );
}
