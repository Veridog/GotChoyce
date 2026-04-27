import { useEffect, useState } from "react";
import { Plus, AlertTriangle, Clock } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../services/api";
import { useTaskStore } from "../hooks/useTasks";
import { useI18n } from "../hooks/i18n";
import { TaskCard } from "../components/TaskCard";
import { TaskForm } from "../components/TaskForm";
import type { Stats } from "../services/api";

const COLORS = ["#ef4444", "#f59e0b", "#6366f1", "#6b7280"];

export function DashboardPage() {
  const { t } = useI18n();

  const QUADRANT_NAMES: Record<string, string> = {
    urgent_important: t("urgentImportant"),
    urgent_not_important: t("urgentNotImportant"),
    not_urgent_important: t("notUrgentImportant"),
    not_urgent_not_important: t("notUrgentNotImportant"),
  };
  const [stats, setStats] = useState<Stats | null>(null);
  const tasks = useTaskStore((s) => s.tasks);
  const openForm = useTaskStore((s) => s.openForm);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);

  useEffect(() => {
    api.stats.get().then(setStats).catch(console.error);
    fetchTasks();
  }, []);

  const quadrantData = stats
    ? Object.entries(stats.quadrant_distribution).map(([k, v]) => ({
        name: QUADRANT_NAMES[k] || k,
        value: v,
      }))
    : [];

  const categoryData = stats
    ? stats.category_distribution.filter((c) => c.count > 0)
    : [];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1>{t("overview")}</h1>
          <p style={{ color: "var(--color-text-muted)", marginTop: 4, fontSize: 13 }}>
            {t("subtitle")}
          </p>
        </div>
        <button
          onClick={() => openForm(null)}
          style={{
            display: "flex", alignItems: "center", gap: 6, padding: "8px 18px",
            background: "var(--color-primary)", color: "white", border: "none",
            borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}
        >
          <Plus size={16} /> {t("newTask")}
        </button>
      </div>

      {stats && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
            <StatCard label={t("totalTasks")} value={stats.total_tasks} color="#6366f1" />
            <StatCard label={t("completed")} value={stats.completed_tasks} color="#22c55e" />
            <StatCard label={t("completionRate")} value={`${stats.completion_rate}%`} color="#f59e0b" />
            <StatCard label={t("overdue")} value={stats.overdue_count} color="#ef4444" icon={AlertTriangle} />
            <StatCard label={t("today")} value={stats.due_today_count} color="#f97316" icon={Clock} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <ChartCard title={t("quadrantDistribution")}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={quadrantData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} ${value}`}>
                    {quadrantData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title={t("categoryDistribution")}>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {categoryData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}

      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>{t("recentTasks")}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {tasks.slice(0, 5).map((t) => (
          <TaskCard key={t.id} task={t} />
        ))}
        {tasks.length === 0 && (
          <p style={{ color: "var(--color-text-muted)", fontSize: 13 }}>{t("noTasks")}</p>
        )}
      </div>

      <TaskForm />
    </div>
  );
}

function StatCard({ label, value, color, icon: Icon }: { label: string; value: string | number; color: string; icon?: typeof AlertTriangle }) {
  return (
    <div style={{ background: "var(--color-surface)", borderRadius: 12, padding: 18, boxShadow: "var(--shadow)", borderTop: `3px solid ${color}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {Icon && <Icon size={14} color={color} />}
        <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>{label}</div>
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4, color }}>{value}</div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--color-surface)", borderRadius: 12, padding: 16, boxShadow: "var(--shadow)" }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{title}</h3>
      {children}
    </div>
  );
}
