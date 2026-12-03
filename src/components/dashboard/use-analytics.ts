"use client";
import { useEffect, useState } from "react";

export type Analytics = {
  kpis: {
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
    activeProjects: number;
    totalProjects: number;
    teamCount: number;
    avgCapacity: number;
    growth: number;
    users: number;
    mrr: number;
  };
  series: { date: string; label: string; created: number; completed: number; signups: number; totalUsers: number }[];
  statuses: { name: string; value: number }[];
  priorities: { name: string; value: number }[];
  projectHealth: { id: string; name: string; status: string; color: string; total: number; done: number; progress: number }[];
  plans: { plan: string; users: number; revenue: number }[];
};

export function useAnalytics() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Could not load analytics"))))
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  return { data, error };
}
