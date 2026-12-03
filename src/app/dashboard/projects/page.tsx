"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Calendar, FolderKanban, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/dashboard/kpi-card";
import { cn } from "@/lib/utils";

type Project = {
  id: string;
  name: string;
  description: string;
  color: "violet" | "cyan" | "emerald" | "rose" | "amber";
  status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
  dueDate: string | null;
  stats: { total: number; done: number; inProgress: number; progress: number };
};

const COLOR_MAP: Record<string, string> = {
  violet: "from-violet-500 to-fuchsia-500",
  cyan: "from-cyan-400 to-blue-600",
  emerald: "from-emerald-400 to-teal-600",
  rose: "from-rose-400 to-pink-600",
  amber: "from-amber-400 to-orange-600",
};

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-500",
  ON_HOLD: "bg-amber-500/15 text-amber-500",
  COMPLETED: "bg-brand-500/15 text-brand-400",
  ARCHIVED: "bg-slate-500/15 text-slate-400",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    color: "violet" as Project["color"],
    status: "ACTIVE" as Project["status"],
    dueDate: "",
  });

  const gridRef = useRef<HTMLDivElement>(null);

  async function load() {
    const res = await fetch("/api/projects");
    const json = await res.json().catch(() => ({}));
    setProjects(json.projects ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!projects) return [];
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== "ALL" && p.status !== filter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projects, search, filter]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || !filtered.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-project-card]", {
        opacity: 0,
        y: 22,
        scale: 0.97,
        duration: 0.45,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, el);
    return () => ctx.revert();
  }, [filtered.length, filter]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", description: "", color: "violet", status: "ACTIVE", dueDate: "" });
    setModalOpen(true);
  }

  function openEdit(p: Project) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      color: p.color,
      status: p.status,
      dueDate: p.dueDate ? p.dueDate.slice(0, 10) : "",
    });
    setModalOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/projects/${editing.id}` : "/api/projects";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, dueDate: form.dueDate || null }),
    });
    setSaving(false);
    if (res.ok) {
      setModalOpen(false);
      load();
    }
  }

  async function remove(id: string) {
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setProjects((prev) => prev?.filter((p) => p.id !== id) ?? null);
  }

  async function quickStatus(p: Project, status: Project["status"]) {
    const res = await fetch(`/api/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) load();
  }

  const input = "glass w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-soft px-3 py-2 sm:max-w-xs">
            <Search className="text-muted h-4 w-4" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-medium transition",
                  filter === s ? "bg-gradient-to-r from-brand-500 to-accent-500 text-white shadow" : "glass text-muted hover:text-[var(--text)]"
                )}
              >
                {s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New project
        </Button>
      </div>

      {/* Grid */}
      {!projects ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} className="h-52" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-brand-400" />
          <h3 className="font-display mt-3 text-lg font-semibold">No matching projects</h3>
          <p className="text-muted mt-1 text-sm">Create a new project or adjust your filters.</p>
          <Button onClick={openCreate} className="mt-5">
            <Plus className="h-4 w-4" /> Create project
          </Button>
        </div>
      ) : (
        <div ref={gridRef} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <div key={p.id} data-project-card className="glass group relative flex flex-col rounded-2xl p-5 transition hover:-translate-y-1 hover:border-brand-400/50">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow", COLOR_MAP[p.color] ?? COLOR_MAP.violet)}>
                    <FolderKanban className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-semibold leading-tight">{p.name}</h3>
                    <select
                      value={p.status}
                      onChange={(e) => quickStatus(p, e.target.value as Project["status"])}
                      className={cn("mt-1 cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold outline-none", STATUS_BADGE[p.status])}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="ON_HOLD">ON HOLD</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-80 transition group-hover:opacity-100">
                  <button type="button" onClick={() => openEdit(p)} className="text-muted rounded-lg p-1.5 hover:bg-black/5 hover:text-[var(--text)] dark:hover:bg-white/5" aria-label="Edit project">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => remove(p.id)} className="text-muted rounded-lg p-1.5 hover:bg-rose-500/10 hover:text-rose-500" aria-label="Delete project">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-muted mt-3 line-clamp-2 flex-1 text-sm">{p.description || "No description provided."}</p>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-muted">
                    {p.stats.done} / {p.stats.total} tasks completed
                  </span>
                  <span className="font-bold">{p.stats.progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                  <div className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", COLOR_MAP[p.color] ?? COLOR_MAP.violet)} style={{ width: `${p.stats.progress}%` }} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-soft pt-3 text-xs">
                <span className="text-muted flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {p.dueDate ? new Date(p.dueDate).toLocaleDateString() : "No deadline"}
                </span>
                <Link href={`/dashboard/tasks?projectId=${p.id}`} className="flex items-center gap-1 font-semibold text-brand-400 hover:underline">
                  View board <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4 backdrop-blur-sm" onClick={() => setModalOpen(false)}>
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={submit}
              className="bg-soft w-full max-w-md space-y-4 rounded-2xl border border-soft p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">{editing ? "Edit project" : "Create project"}</h2>
                <button type="button" onClick={() => setModalOpen(false)} className="text-muted hover:text-[var(--text)]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-medium">Project name</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Mobile App Launch" className={input} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium">Description</span>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Key goals and deliverables…" className={input} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Status</span>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Project["status"] })} className={input}>
                    <option value="ACTIVE">Active</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Due date</span>
                  <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={input} />
                </label>
              </div>
              <div>
                <span className="mb-1.5 block text-xs font-medium">Accent color</span>
                <div className="flex gap-2.5">
                  {(["violet", "cyan", "emerald", "rose", "amber"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      className={cn("h-8 w-8 rounded-full bg-gradient-to-br transition", COLOR_MAP[c], form.color === c && "ring-2 ring-brand-400 ring-offset-2 ring-offset-[var(--bg)]")}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save changes" : "Create project"}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
