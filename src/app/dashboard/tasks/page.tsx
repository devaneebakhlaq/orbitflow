"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Kanban, LayoutList, Loader2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/dashboard/user-context";
import { SkeletonCard } from "@/components/dashboard/kpi-card";
import { cn } from "@/lib/utils";

type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

type Task = {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string;
  dueDate: string | null;
  projectId: string | null;
  assigneeId: string | null;
  project: { id: string; name: string; color: string } | null;
  assignee: { id: string; name: string; avatarColor: string; role: string } | null;
};

type ProjectOption = { id: string; name: string };
type MemberOption = { id: string; name: string };

const COLUMNS: { id: TaskStatus; label: string; dot: string }[] = [
  { id: "BACKLOG", label: "Backlog", dot: "bg-slate-400" },
  { id: "TODO", label: "To Do", dot: "bg-cyan-400" },
  { id: "IN_PROGRESS", label: "In Progress", dot: "bg-brand-500" },
  { id: "REVIEW", label: "In Review", dot: "bg-amber-400" },
  { id: "DONE", label: "Done", dot: "bg-emerald-400" },
];

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  LOW: "bg-slate-500/15 text-slate-400",
  MEDIUM: "bg-cyan-500/15 text-cyan-400",
  HIGH: "bg-amber-500/15 text-amber-500",
  URGENT: "bg-rose-500/15 text-rose-500",
};

function TasksInner() {
  const searchParams = useSearchParams();
  const initialProject = searchParams.get("projectId") || "ALL";

  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [view, setView] = useState<"board" | "list">("board");
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState(initialProject);
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "TODO" as TaskStatus,
    priority: "MEDIUM" as TaskPriority,
    tags: "",
    projectId: "",
    assigneeId: "",
    dueDate: "",
  });

  const boardRef = useRef<HTMLDivElement>(null);

  async function loadAll() {
    const [tRes, pRes, mRes] = await Promise.all([
      fetch("/api/tasks").then((r) => r.json()),
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/team").then((r) => r.json()),
    ]);
    setTasks(tRes.tasks ?? []);
    setProjects(pRes.projects ?? []);
    setMembers(mRes.members ?? []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    if (!tasks) return [];
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (projectFilter !== "ALL" && t.projectId !== projectFilter) return false;
      if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.tags.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, search, projectFilter, priorityFilter]);

  useEffect(() => {
    const el = boardRef.current;
    if (!el || !tasks || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-task-card]", {
        opacity: 0,
        y: 14,
        duration: 0.35,
        stagger: 0.03,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, el);
    return () => ctx.revert();
  }, [view, tasks?.length]);

  function openCreate(defaultStatus: TaskStatus = "TODO") {
    setEditing(null);
    setForm({
      title: "",
      description: "",
      status: defaultStatus,
      priority: "MEDIUM",
      tags: "",
      projectId: projectFilter !== "ALL" ? projectFilter : projects[0]?.id ?? "",
      assigneeId: members[0]?.id ?? "",
      dueDate: "",
    });
    setModalOpen(true);
  }

  function openEdit(t: Task) {
    setEditing(t);
    setForm({
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      tags: t.tags,
      projectId: t.projectId ?? "",
      assigneeId: t.assigneeId ?? "",
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
    });
    setModalOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/tasks/${editing.id}` : "/api/tasks";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        projectId: form.projectId || null,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate || null,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setModalOpen(false);
      loadAll();
    }
  }

  async function moveTask(id: string, status: TaskStatus) {
    setTasks((prev) => prev?.map((t) => (t.id === id ? { ...t, status } : t)) ?? null);
    await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function removeTask(id: string) {
    setTasks((prev) => prev?.filter((t) => t.id !== id) ?? null);
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  }

  const input = "glass w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="glass flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-soft px-3 py-2 sm:max-w-xs">
            <Search className="text-muted h-4 w-4" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks or tags…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>

          <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} className="glass rounded-xl px-3 py-2 text-xs font-medium outline-none">
            <option value="ALL">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="glass rounded-xl px-3 py-2 text-xs font-medium outline-none">
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="glass flex rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setView("board")}
              className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition", view === "board" ? "bg-brand-500 text-white" : "text-muted")}
            >
              <Kanban className="h-3.5 w-3.5" /> Board
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition", view === "list" ? "bg-brand-500 text-white" : "text-muted")}
            >
              <LayoutList className="h-3.5 w-3.5" /> List
            </button>
          </div>
          <Button onClick={() => openCreate("TODO")}>
            <Plus className="h-4 w-4" /> New task
          </Button>
        </div>
      </div>

      {/* Content */}
      {!tasks ? (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {[0, 1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} className="h-72" />
          ))}
        </div>
      ) : view === "board" ? (
        <div ref={boardRef} className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-5">
          {COLUMNS.map((col) => {
            const items = filtered.filter((t) => t.status === col.id);
            const isOver = dragOverCol === col.id;
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverCol(null);
                  if (draggedId) moveTask(draggedId, col.id);
                  setDraggedId(null);
                }}
                className={cn(
                  "glass flex min-h-[420px] flex-col rounded-2xl p-3 transition",
                  isOver && "border-brand-500 ring-2 ring-brand-500/30"
                )}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full", col.dot)} />
                    <span className="text-sm font-semibold">{col.label}</span>
                    <span className="text-muted rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold dark:bg-white/5">{items.length}</span>
                  </div>
                  <button type="button" onClick={() => openCreate(col.id)} className="text-muted rounded-lg p-1 hover:bg-black/5 hover:text-[var(--text)] dark:hover:bg-white/5" title="Add task here">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 space-y-2.5">
                  {items.map((t) => (
                    <div
                      key={t.id}
                      data-task-card
                      draggable
                      onDragStart={() => setDraggedId(t.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverCol(null);
                      }}
                      className={cn(
                        "bg-soft group cursor-grab rounded-xl border border-soft p-3.5 transition hover:-translate-y-0.5 hover:border-brand-400/50 active:cursor-grabbing",
                        draggedId === t.id && "opacity-50"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", PRIORITY_STYLE[t.priority])}>
                          {t.priority}
                        </span>
                        <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                          <button type="button" onClick={() => openEdit(t)} className="text-muted rounded p-1 hover:text-[var(--text)]" aria-label="Edit task">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => removeTask(t.id)} className="text-muted rounded p-1 hover:text-rose-500" aria-label="Delete task">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="mt-2 text-sm font-semibold leading-snug">{t.title}</h4>
                      {t.project && <p className="text-muted mt-1 text-[11px]">{t.project.name}</p>}

                      {t.tags && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {t.tags.split(",").filter(Boolean).slice(0, 3).map((tag) => (
                            <span key={tag} className="rounded-md bg-brand-500/10 px-1.5 py-0.5 text-[10px] font-medium text-brand-400">
                              {tag.trim()}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between border-t border-soft pt-2.5">
                        {t.assignee ? (
                          <div className="flex items-center gap-1.5">
                            <Avatar name={t.assignee.name} color={t.assignee.avatarColor} className="h-6 w-6 text-[10px]" />
                            <span className="text-muted max-w-[90px] truncate text-[11px]">{t.assignee.name.split(" ")[0]}</span>
                          </div>
                        ) : (
                          <span className="text-muted text-[11px]">Unassigned</span>
                        )}

                        <select
                          value={t.status}
                          onChange={(e) => moveTask(t.id, e.target.value as TaskStatus)}
                          aria-label="Move task status"
                          className="text-muted cursor-pointer rounded-md bg-transparent text-[11px] outline-none hover:text-brand-400"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.id} value={c.id} className="bg-[var(--bg-soft)] text-[var(--text)]">
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div ref={boardRef} className="glass overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-soft text-xs uppercase text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((t) => (
                  <tr key={t.id} data-task-card className="transition hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium">{t.title}</td>
                    <td className="text-muted px-4 py-3 text-xs">{t.project?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <select
                        value={t.status}
                        onChange={(e) => moveTask(t.id, e.target.value as TaskStatus)}
                        className="glass rounded-lg px-2 py-1 text-xs outline-none"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", PRIORITY_STYLE[t.priority])}>{t.priority}</span>
                    </td>
                    <td className="px-4 py-3 text-xs">{t.assignee?.name ?? "Unassigned"}</td>
                    <td className="text-muted px-4 py-3 text-xs">
                      {t.dueDate ? (
                        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(t.dueDate).toLocaleDateString()}</span>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEdit(t)} className="text-muted mr-2 hover:text-[var(--text)]"><Pencil className="inline h-4 w-4" /></button>
                      <button type="button" onClick={() => removeTask(t.id)} className="text-muted hover:text-rose-500"><Trash2 className="inline h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
              className="bg-soft w-full max-w-lg space-y-4 rounded-2xl border border-soft p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">{editing ? "Edit task" : "Create task"}</h2>
                <button type="button" onClick={() => setModalOpen(false)} className="text-muted hover:text-[var(--text)]"><X className="h-5 w-5" /></button>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-medium">Title</span>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Deploy Q4 analytics view" className={input} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium">Description</span>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Acceptance criteria & notes…" className={input} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Status</span>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })} className={input}>
                    {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Priority</span>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })} className={input}>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Project</span>
                  <select value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className={input}>
                    <option value="">No project</option>
                    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Assignee</span>
                  <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })} className={input}>
                    <option value="">Unassigned</option>
                    {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Tags (comma separated)</span>
                  <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Frontend, Sprint 4" className={input} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Due date</span>
                  <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={input} />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save changes" : "Create task"}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense>
      <TasksInner />
    </Suspense>
  );
}
