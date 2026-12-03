"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mail, Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import { Avatar, avatarGradients } from "@/components/dashboard/user-context";
import { SkeletonCard } from "@/components/dashboard/kpi-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  avatarColor: "violet" | "cyan" | "emerald" | "rose" | "amber";
  status: "ONLINE" | "BUSY" | "AWAY";
  capacity: number;
  taskCount: number;
  openTasks: number;
};

const STATUS_DOT: Record<Member["status"], { dot: string; text: string }> = {
  ONLINE: { dot: "bg-emerald-400", text: "text-emerald-500" },
  BUSY: { dot: "bg-rose-400", text: "text-rose-500" },
  AWAY: { dot: "bg-amber-400", text: "text-amber-500" },
};

export default function TeamPage() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "Product Engineer",
    department: "Engineering",
    avatarColor: "cyan" as Member["avatarColor"],
    status: "ONLINE" as Member["status"],
    capacity: 75,
  });

  const gridRef = useRef<HTMLDivElement>(null);

  async function load() {
    const res = await fetch("/api/team");
    const json = await res.json().catch(() => ({}));
    setMembers(json.members ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  const departments = useMemo(() => {
    if (!members) return ["ALL"];
    return ["ALL", ...Array.from(new Set(members.map((m) => m.department)))];
  }, [members]);

  const filtered = useMemo(() => {
    if (!members) return [];
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (deptFilter !== "ALL" && m.department !== deptFilter) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.role.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [members, search, deptFilter]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el || !filtered.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-member-card]", {
        opacity: 0,
        y: 20,
        duration: 0.45,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, el);
    return () => ctx.revert();
  }, [filtered.length, deptFilter]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", email: "", role: "Product Engineer", department: "Engineering", avatarColor: "cyan", status: "ONLINE", capacity: 75 });
    setModalOpen(true);
  }

  function openEdit(m: Member) {
    setEditing(m);
    setForm({
      name: m.name,
      email: m.email,
      role: m.role,
      department: m.department,
      avatarColor: m.avatarColor,
      status: m.status,
      capacity: m.capacity,
    });
    setModalOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/team/${editing.id}` : "/api/team";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setModalOpen(false);
      load();
    }
  }

  async function remove(id: string) {
    await fetch(`/api/team/${id}`, { method: "DELETE" });
    setMembers((prev) => prev?.filter((m) => m.id !== id) ?? null);
  }

  async function cycleStatus(m: Member) {
    const order: Member["status"][] = ["ONLINE", "BUSY", "AWAY"];
    const next = order[(order.indexOf(m.status) + 1) % order.length];
    setMembers((prev) => prev?.map((x) => (x.id === m.id ? { ...x, status: next } : x)) ?? null);
    await fetch(`/api/team/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
  }

  const input = "glass w-full rounded-xl px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

  return (
    <div className="space-y-4">
      <div className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="flex min-w-[210px] flex-1 items-center gap-2 rounded-xl border border-soft px-3 py-2 sm:max-w-xs">
            <Search className="text-muted h-4 w-4" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search team members…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {departments.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeptFilter(d)}
                className={cn(
                  "rounded-xl px-3 py-1.5 text-xs font-medium transition",
                  deptFilter === d ? "bg-gradient-to-r from-brand-500 to-accent-500 text-white shadow" : "glass text-muted hover:text-[var(--text)]"
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add member
        </Button>
      </div>

      {!members ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <SkeletonCard key={i} className="h-48" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-brand-400" />
          <h3 className="font-display mt-3 text-lg font-semibold">No team members found</h3>
          <p className="text-muted mt-1 text-sm">Invite a member to assign tasks and balance capacity.</p>
          <Button onClick={openCreate} className="mt-5">
            <Plus className="h-4 w-4" /> Add team member
          </Button>
        </div>
      ) : (
        <div ref={gridRef} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => {
            const st = STATUS_DOT[m.status];
            return (
              <div key={m.id} data-member-card className="glass group rounded-2xl p-5 transition hover:-translate-y-1 hover:border-brand-400/50">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <Avatar name={m.name} color={m.avatarColor} className="h-12 w-12 rounded-2xl text-base" />
                      <span className={cn("absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-[var(--bg)]", st.dot)} />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold">{m.name}</h3>
                      <p className="text-muted text-xs">{m.role} · {m.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-80 transition group-hover:opacity-100">
                    <button type="button" onClick={() => openEdit(m)} className="text-muted rounded-lg p-1.5 hover:bg-black/5 hover:text-[var(--text)] dark:hover:bg-white/5" aria-label="Edit member">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => remove(m.id)} className="text-muted rounded-lg p-1.5 hover:bg-rose-500/10 hover:text-rose-500" aria-label="Remove member">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-muted mt-4 flex items-center gap-2 text-xs">
                  <Mail className="h-3.5 w-3.5" /> {m.email}
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-muted">Weekly capacity</span>
                    <span className="font-bold">{m.capacity}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/5">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-700",
                        m.capacity >= 85 ? "bg-gradient-to-r from-amber-400 to-rose-500" : "bg-gradient-to-r from-brand-500 to-accent-400"
                      )}
                      style={{ width: `${m.capacity}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-soft pt-3 text-xs">
                  <span className="text-muted">
                    <strong className="text-[var(--text)]">{m.openTasks}</strong> open / {m.taskCount} total tasks
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleStatus(m)}
                    className={cn("flex items-center gap-1.5 rounded-full bg-black/5 px-2.5 py-1 font-semibold transition hover:opacity-80 dark:bg-white/5", st.text)}
                    title="Click to cycle status"
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
                    {m.status}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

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
                <h2 className="font-display text-lg font-bold">{editing ? "Edit team member" : "Add team member"}</h2>
                <button type="button" onClick={() => setModalOpen(false)} className="text-muted hover:text-[var(--text)]"><X className="h-5 w-5" /></button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Full name</span>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Alex Rivera" className={input} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Email</span>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="alex@orbitflow.io" className={input} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Role</span>
                  <input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={input} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Department</span>
                  <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={input} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Availability</span>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Member["status"] })} className={input}>
                    <option value="ONLINE">Online</option>
                    <option value="BUSY">Busy</option>
                    <option value="AWAY">Away</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium">Capacity ({form.capacity}%)</span>
                  <input type="range" min={0} max={100} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="mt-2.5 w-full accent-brand-500" />
                </label>
              </div>
              <div>
                <span className="mb-1.5 block text-xs font-medium">Avatar colour</span>
                <div className="flex gap-2.5">
                  {Object.entries(avatarGradients).map(([key, grad]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setForm({ ...form, avatarColor: key as Member["avatarColor"] })}
                      className={cn("h-8 w-8 rounded-full bg-gradient-to-br transition", grad, form.avatarColor === key && "ring-2 ring-brand-400 ring-offset-2 ring-offset-[var(--bg)]")}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "Save changes" : "Add member"}
                </Button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
