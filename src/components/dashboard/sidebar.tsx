"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, FolderKanban, Kanban, LayoutDashboard, LogOut, Settings, ShieldCheck, Users, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { Avatar, useUser } from "./user-context";
import { cn } from "@/lib/utils";

export const nav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/tasks", label: "Tasks Board", icon: Kanban },
  { href: "/dashboard/team", label: "Team", icon: Users },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-8">
        <Logo href="/dashboard" />
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map((item) => {
          const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active ? "text-white" : "text-muted hover:text-[var(--text)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 shadow-lg shadow-brand-500/30"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <item.icon className="relative h-[18px] w-[18px]" />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mx-3 mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600/20 via-accent-500/10 to-pink-500/10 p-4 ring-1 ring-brand-500/20">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> {user.plan.charAt(0) + user.plan.slice(1).toLowerCase()} Workspace
          </span>
        </div>
        <p className="text-muted mt-1 text-xs leading-relaxed">
          PostgreSQL synced · Press <kbd className="rounded border border-soft px-1 text-[10px]">Ctrl K</kbd> to jump anywhere.
        </p>
      </div>

      <div className="flex items-center gap-3 border-t border-soft p-4">
        <Avatar name={user.name} color={user.avatarColor} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{user.name}</div>
          <div className="text-muted truncate text-xs">{user.email}</div>
        </div>
        <button
          onClick={logout}
          aria-label="Log out"
          title="Log out"
          className="text-muted grid h-9 w-9 place-items-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-500"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  return (
    <>
      <aside className="glass fixed inset-y-3 left-3 z-40 hidden w-64 rounded-2xl lg:block">
        <SidebarInner />
      </aside>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.aside
              className="bg-soft fixed inset-y-0 left-0 z-50 w-72 border-r border-soft lg:hidden"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <button
                onClick={onClose}
                className="text-muted absolute right-3 top-5 grid h-9 w-9 place-items-center rounded-lg"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarInner onNavigate={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
