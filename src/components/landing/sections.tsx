"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Check,
  ChevronDown,
  FolderKanban,
  Kanban,
  Layers,
  Lock,
  Moon,
  Rocket,
  Shield,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/ui/count-up";
import { Reveal, fadeUp, stagger } from "@/components/ui/reveal";
import { GsapMagnetic, GsapStaggerGrid, GsapTiltCard } from "@/components/gsap/motion-primitives";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

function SectionTitle({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">{eyebrow}</span>
      <h2 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2>
      <p className="text-muted mt-4 text-lg">{sub}</p>
    </Reveal>
  );
}

export function Stats() {
  const stats = [
    { v: 18500, s: "+", l: "Tasks shipped" },
    { v: 99.9, s: "%", l: "Workspace uptime", d: 1 },
    { v: 42, s: "%", l: "Faster sprint delivery" },
    { v: 4.9, s: "/5", l: "Team satisfaction", d: 1 },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 pb-8">
      <GsapStaggerGrid className="glass grid grid-cols-2 gap-6 rounded-3xl p-8 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} data-gsap-item className="text-center">
            <div className="font-display text-3xl font-bold sm:text-4xl">
              <CountUp value={s.v} decimals={s.d ?? 0} suffix={s.s} />
            </div>
            <div className="text-muted mt-1 text-sm">{s.l}</div>
          </div>
        ))}
      </GsapStaggerGrid>
    </section>
  );
}

const features = [
  {
    icon: Kanban,
    title: "Interactive Kanban & List",
    text: "Drag or quick-move tasks across Backlog, To Do, In Progress, Review, and Done with instant Postgres persistence.",
  },
  {
    icon: FolderKanban,
    title: "Project Portfolio Tracking",
    text: "Group initiatives by color-coded projects with live completion percentages, due dates, and health status.",
  },
  {
    icon: Users,
    title: "Team & Capacity Control",
    text: "Manage team roles, departments, availability status, and weekly workload allocation in one view.",
  },
  {
    icon: BarChart3,
    title: "Live Operations Analytics",
    text: "Track sprint velocity, task completion rates, priority distribution, and project progress with interactive charts.",
  },
  {
    icon: Zap,
    title: "3D & GSAP Interactions",
    text: "Hardware-accelerated Three.js orbital visualizers, Ctrl+K command palette, and GSAP motion choreography.",
  },
  {
    icon: Lock,
    title: "Secure & Self-Hosted Ready",
    text: "Bcrypt password hashing, httpOnly JWT sessions, and full audit activity logs backed by Neon Postgres & Prisma.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <SectionTitle
        eyebrow="Capabilities"
        title={
          <>
            Built for clarity, <span className="text-gradient">engineered for speed</span>
          </>
        }
        sub="Every tool your operations and engineering teams need — without bloated menus or external API dependencies."
      />
      <GsapStaggerGrid className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} data-gsap-item>
            <GsapTiltCard className="h-full p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-400 ring-1 ring-brand-500/30 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="font-display mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="text-muted mt-2 text-sm leading-relaxed">{f.text}</p>
            </GsapTiltCard>
          </div>
        ))}
      </GsapStaggerGrid>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { icon: Layers, t: "Organize Projects", d: "Spin up projects with custom colors, milestones, and due dates in seconds." },
    { icon: Users, t: "Assign & Balance", d: "Delegate tasks to team members, set priorities, and monitor workload capacity." },
    { icon: Rocket, t: "Ship & Measure", d: "Move cards across the Kanban board while live analytics update automatically." },
  ];
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <SectionTitle eyebrow="Workflow" title="From planning to shipped in 3 steps" sub="Zero configuration overhead. Sign in and manage immediately." />
      <GsapStaggerGrid className="relative mt-16 grid gap-8 md:grid-cols-3" stagger={0.14}>
        <div
          aria-hidden
          className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-brand-500 via-accent-400 to-pink-500 opacity-60 md:block"
        />
        {steps.map((s, i) => (
          <div key={s.t} data-gsap-item className="relative text-center">
            <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-xl shadow-brand-500/30 transition-transform duration-300 hover:scale-110">
              <s.icon className="h-7 w-7" />
              <span className="bg-soft absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-soft text-xs font-bold">{i + 1}</span>
            </div>
            <h3 className="font-display mt-6 text-lg font-semibold">{s.t}</h3>
            <p className="text-muted mx-auto mt-2 max-w-xs text-sm">{s.d}</p>
          </div>
        ))}
      </GsapStaggerGrid>
    </section>
  );
}

const plans = [
  { name: "Free", monthly: 0, desc: "For solo builders & small projects", features: ["Up to 5 active projects", "Kanban & list views", "7-day activity log"], cta: "Start free" },
  { name: "Pro", monthly: 19, desc: "For fast-moving product teams", features: ["Unlimited projects & tasks", "Team capacity tracking", "30-day velocity analytics", "Command palette (Ctrl+K)"], cta: "Go Pro", popular: true },
  { name: "Team", monthly: 49, desc: "For scaling organizations", features: ["Everything in Pro", "Unlimited team members", "Priority SLA reporting", "Full audit trail"], cta: "Start team plan" },
];

export function Pricing() {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <SectionTitle eyebrow="Pricing" title="Simple, transparent plans" sub="Switch plans anytime directly inside your workspace settings." />
      <div className="mt-8 flex justify-center">
        <div className="glass relative flex rounded-full p-1 text-sm">
          {["Monthly", "Yearly"].map((label, i) => {
            const active = yearly === (i === 1);
            return (
              <button key={label} onClick={() => setYearly(i === 1)} className={cn("relative z-10 rounded-full px-5 py-2 font-medium transition", active ? "text-white" : "text-muted")}>
                {active && <motion.span layoutId="billing" className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-brand-500 to-accent-500" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                {label} {i === 1 && <span className="ml-1 text-xs opacity-80">-20%</span>}
              </button>
            );
          })}
        </div>
      </div>
      <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="mt-12 grid items-stretch gap-6 md:grid-cols-3">
        {plans.map((p) => {
          const price = yearly ? Math.round(p.monthly * 0.8) : p.monthly;
          return (
            <motion.div key={p.name} variants={fadeUp} whileHover={{ y: -8 }} className={cn("relative rounded-3xl p-[1px]", p.popular ? "bg-gradient-to-b from-brand-500 via-accent-500 to-pink-500" : "")}>
              <div className={cn("relative flex h-full flex-col rounded-3xl p-7", p.popular ? "bg-soft" : "glass")}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-500 to-accent-500 px-3 py-1 text-xs font-semibold text-white">Most popular</span>}
                <h3 className="font-display text-xl font-semibold">{p.name}</h3>
                <p className="text-muted mt-1 text-sm">{p.desc}</p>
                <div className="mt-6 flex items-end gap-1">
                  <AnimatePresence mode="popLayout">
                    <motion.span key={price} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="font-display text-5xl font-bold">
                      ${price}
                    </motion.span>
                  </AnimatePresence>
                  <span className="text-muted mb-2 text-sm">/ month</span>
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/15 text-emerald-500"><Check className="h-3.5 w-3.5" /></span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Button href="/signup" variant={p.popular ? "primary" : "outline"} className="mt-8 w-full">{p.cta}</Button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}

const faqs = [
  { q: "Does OrbitFlow require any external AI API keys?", a: "No. OrbitFlow is a pure, deterministic project, task, and team management platform backed directly by PostgreSQL and Prisma — zero external API keys or billing surprises." },
  { q: "What management features are included?", a: "Full project lifecycle management, an interactive Kanban board with drag-and-drop and list views, team roster & workload capacity tracking, live analytics, activity logs, and a Ctrl+K command palette." },
  { q: "How is my workspace data stored and secured?", a: "All data is persisted in your Neon PostgreSQL database through Prisma. Passwords are hashed with bcrypt and sessions use signed httpOnly JWT cookies." },
  { q: "Can I try it before creating an account?", a: "Yes — click 'Explore live workspace' or 'Use demo account' on the login screen to sign in instantly with pre-seeded projects, tasks, and team members." },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-6 py-24">
      <SectionTitle eyebrow="FAQ" title="Questions? Answers." sub="Everything you need to know about OrbitFlow." />
      <div className="mt-12 space-y-3">
        {faqs.map((f, i) => (
          <Reveal key={f.q} delay={i * 0.05}>
            <div className="glass overflow-hidden rounded-2xl">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium">
                {f.q}
                <motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown className="h-5 w-5 text-brand-400" /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                    <p className="text-muted px-6 pb-5 text-sm leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function CTA() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-accent-500 bg-[length:200%_200%] px-8 py-16 text-center text-white animate-gradient sm:px-16">
          <motion.div aria-hidden className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/20 blur-3xl" animate={{ x: [0, 60, 0], y: [0, 40, 0] }} transition={{ duration: 10, repeat: Infinity }} />
          <motion.div aria-hidden className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-pink-400/30 blur-3xl" animate={{ x: [0, -50, 0], y: [0, -30, 0] }} transition={{ duration: 12, repeat: Infinity }} />
          <h2 className="font-display relative text-3xl font-bold sm:text-5xl">Ready to bring your projects into orbit?</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/80">Create your OrbitFlow workspace and start organizing tasks, projects, and teams in under a minute.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <GsapMagnetic>
              <Button href="/signup" variant="white">Get started free</Button>
            </GsapMagnetic>
            <Button href="/login" variant="ghost" className="text-white hover:bg-white/10">Use demo account →</Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-soft">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
        <Logo />
        <div className="text-muted flex gap-6 text-sm">
          <a href="#features" className="hover:text-[var(--text)]">Features</a>
          <a href="#how" className="hover:text-[var(--text)]">Workflow</a>
          <a href="#pricing" className="hover:text-[var(--text)]">Pricing</a>
          <a href="#faq" className="hover:text-[var(--text)]">FAQ</a>
        </div>
        <p className="text-muted text-sm">© {new Date().getFullYear()} OrbitFlow. Built with Next.js, Three.js & GSAP.</p>
      </div>
    </footer>
  );
}
