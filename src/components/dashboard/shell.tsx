"use client";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, ArrowRight, Bell, FolderKanban, Kanban, Menu, Search, X } from "lucide-react";
import { Sidebar, nav } from "./sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, useUser } from "./user-context";

type ActivityItem = { id: string; action: string; entityType: string; entityTitle: string; createdAt: string };
type QuickProject = { id: string; name: string; status: string };
type QuickTask = { id: string; title: string; status: string; priority: string };

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [projects, setProjects] = useState<QuickProject[]>([]);
  const [tasks, setTasks] = useState<QuickTask[]>([]);

  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();
  const current = [...nav].reverse().find((n) => (n.href === "/dashboard" ? pathname === n.href : pathname.startsWith(n.href)));

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Load workspace items when command palette opens
  useEffect(() => {
    if (!cmdOpen) return;
    setQuery("");
    Promise.all([
      fetch("/api/projects").then((r) => (r.ok ? r.json() : { projects: [] })),
      fetch("/api/tasks").then((r) => (r.ok ? r.json() : { tasks: [] })),
    ])
      .then(([p, t]) => {
        setProjects(p.projects ?? []);
        setTasks(t.tasks ?? []);
      })
      .catch(() => {});
  }, [cmdOpen]);

  // Load recent activity when notifications open
  useEffect(() => {
    if (!notifOpen) return;
    fetch("/api/activity")
      .then((r) => (r.ok ? r.json() : { activities: [] }))
      .then((j) => setActivities(j.activities ?? []))
      .catch(() => {});
  }, [notifOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return {
      routes: nav.filter((n) => n.label.toLowerCase().includes(q)),
      projects: projects.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 4),
      tasks: tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 5),
    };
  }, [query, projects, tasks]);

  function go(href: string) {
    setCmdOpen(false);
    router.push(href);
  }

  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 right-0 h-[480px] w-[480px] rounded-full bg-brand-600/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[380px] w-[380px] rounded-full bg-accent-500/10 blur-[120px]" />
      </div>
      <Sidebar mobileOpen={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-[17.5rem]">
        <header className="sticky top-0 z-30 px-3 pt-3 lg:px-4">
          <div className="glass flex items-center gap-3 rounded-2xl px-4 py-2.5">
            <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <AnimatePresence mode="wait">
              <motion.h1
                key={current?.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="font-display text-lg font-semibold"
              >
                {current?.label ?? "Dashboard"}
              </motion.h1>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="ml-auto hidden max-w-xs flex-1 items-center gap-2 rounded-xl border border-soft px-3 py-2 text-left transition hover:border-brand-400/50 md:flex"
            >
              <Search className="text-muted h-4 w-4" />
              <span className="text-muted flex-1 text-sm">Jump to project, task, page…</span>
              <kbd className="text-muted whitespace-nowrap rounded border border-soft px-1.5 text-[10px]">Ctrl K</kbd>
            </button>

            <div className="relative ml-auto flex items-center gap-2 md:ml-0">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="glass grid h-10 w-10 place-items-center rounded-xl md:hidden"
                aria-label="Search"
              >
                <Search className="h-[18px] w-[18px]" />
              </button>

              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="glass relative grid h-10 w-10 place-items-center rounded-xl transition hover:border-brand-400/50"
                aria-label="Activity notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand-400 ring-2 ring-[var(--bg)]" />
              </button>

              <ThemeToggle />
              <Avatar name={user.name} color={user.avatarColor} className="h-10 w-10 text-sm" />

              {/* Notifications / Activity Popover */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="bg-soft absolute right-0 top-12 z-50 w-80 rounded-2xl border border-soft p-4 shadow-2xl"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        <Activity className="h-4 w-4 text-brand-400" /> Workspace Activity
                      </span>
                      <button type="button" onClick={() => setNotifOpen(false)} className="text-muted hover:text-[var(--text)]">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                      {activities.length === 0 && <p className="text-muted py-4 text-center text-xs">No recent activity yet.</p>}
                      {activities.map((a) => (
                        <div key={a.id} className="rounded-xl border border-soft p-2.5 text-xs">
                          <div>
                            <span className="font-semibold capitalize">{a.action}</span>{" "}
                            <span className="text-brand-400 font-medium">{a.entityTitle}</span>
                          </div>
                          <div className="text-muted mt-1 text-[11px]">{new Date(a.createdAt).toLocaleString()}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="p-3 lg:p-4"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>

      {/* Interactive Command Palette Modal */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-20 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-soft w-full max-w-lg overflow-hidden rounded-2xl border border-soft shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-soft px-4 py-3">
                <Search className="text-muted h-4 w-4" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search navigation, projects, or tasks…"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
                />
                <button type="button" onClick={() => setCmdOpen(false)} className="text-muted rounded border border-soft px-1.5 py-0.5 text-[10px]">
                  ESC
                </button>
              </div>
              <div className="max-h-96 space-y-4 overflow-y-auto p-3">
                <div>
                  <div className="text-muted px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider">Pages</div>
                  <div className="space-y-1">
                    {filtered.routes.map((r) => (
                      <button
                        key={r.href}
                        type="button"
                        onClick={() => go(r.href)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-brand-500/10"
                      >
                        <r.icon className="h-4 w-4 text-brand-400" />
                        <span className="flex-1 font-medium">{r.label}</span>
                        <ArrowRight className="text-muted h-3.5 w-3.5" />
                      </button>
                    ))}
                  </div>
                </div>

                {filtered.projects.length > 0 && (
                  <div>
                    <div className="text-muted px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider">Projects</div>
                    <div className="space-y-1">
                      {filtered.projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => go(`/dashboard/tasks?projectId=${p.id}`)}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-brand-500/10"
                        >
                          <FolderKanban className="h-4 w-4 text-accent-400" />
                          <span className="flex-1 truncate font-medium">{p.name}</span>
                          <span className="text-muted text-xs">{p.status}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filtered.tasks.length > 0 && (
                  <div>
                    <div className="text-muted px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider">Tasks</div>
                    <div className="space-y-1">
                      {filtered.tasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => go("/dashboard/tasks")}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-brand-500/10"
                        >
                          <Kanban className="h-4 w-4 text-emerald-400" />
                          <span className="flex-1 truncate font-medium">{t.title}</span>
                          <span className="text-muted text-xs">{t.priority}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
