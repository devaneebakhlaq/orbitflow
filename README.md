# OrbitFlow — Interactive Project & Operations Management Platform

A full-stack, interactive project, task, and team management platform built with **Next.js 16 (App Router)**, **Three.js**, **GSAP**, **TypeScript**, **Tailwind CSS 4**, **Framer Motion**, **Recharts**, **Prisma**, and **PostgreSQL**.

## Features

- **Interactive 3D & GSAP Landing Experience** — Three.js WebGL orbital hero canvas, GSAP timeline choreography, magnetic CTAs, 3D tilt feature cards, interactive dashboard preview tabs, monthly/yearly pricing toggle, FAQ accordion, and dark/light mode.
- **Project Portfolio Management** — Create, edit, archive, and track projects with custom accent colors, deadlines, live completion progress bars, and task counts.
- **Interactive Kanban & List Task Board** — Drag-and-drop tasks across Backlog, To Do, In Progress, In Review, and Done columns, switch to table/list view, filter by project/priority/search, and assign team members.
- **Team & Capacity Management** — Manage team members, roles, departments, availability statuses (`ONLINE`, `BUSY`, `AWAY`), workload capacity sliders, and open task counts.
- **3D Project Orbit & Operations Analytics** — Interactive Three.js 3D workspace visualizer (`OrbitCluster`), 30-day task velocity charts, priority bar charts, status distribution, and workspace activity audit logs.
- **Command Palette (`Ctrl+K`) & Activity Feed** — Instant global search across pages, projects, and tasks, plus a live notifications popover.
- **Real Authentication & Plan Management** — Passwords hashed with **bcrypt**, signed **JWT** sessions in httpOnly cookies, protected `/dashboard` routes (`src/proxy.ts`), and interactive subscription plan switching (`FREE`, `PRO`, `TEAM`).
- **Demo Workspace** — Pre-seeded account: `demo@orbitflow.io` / `demo1234`.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Three.js, GSAP, Framer Motion, Recharts, lucide-react |
| Backend | Express.js 5 API server (`server/index.ts`, port 4000) proxied via Next.js rewrites |
| Database | Neon serverless PostgreSQL + Prisma ORM (`prisma/schema.prisma`) |
| Auth | bcryptjs + jose (JWT) in httpOnly cookies |

## Local Setup

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `DIRECT_URL`, and `JWT_SECRET`.
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Push the Prisma schema and seed demo data:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
