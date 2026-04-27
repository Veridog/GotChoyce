import { useEffect, useState } from "react";
import { Plus, AlertTriangle, Clock, Target, Circle, Zap } from "lucide-react";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useTaskStore } from "../hooks/useTasks";
import { useCategoryStore } from "../hooks/useCategories";
import { useI18n, t } from "../hooks/i18n";
import { TaskCard } from "../components/TaskCard";
import { TaskForm } from "../components/TaskForm";
import { CategoryFilter } from "../components/CategoryFilter";
import { Pagination } from "../components/Pagination";
import type { Task } from "../services/api";
import styles from "./MatrixPage.module.css";

interface QuadrantDef {
  key: string;
  titleKey: "doFirst" | "schedule" | "plan" | "delegate";
  labelKey: "urgentImportant" | "urgentNotImportant" | "notUrgentImportant" | "notUrgentNotImportant";
  icon: typeof AlertTriangle;
  color: string;
}

const QUADRANTS: QuadrantDef[] = [
  { key: "urgent_important", titleKey: "doFirst", labelKey: "urgentImportant", icon: AlertTriangle, color: "#ef4444" },
  { key: "urgent_not_important", titleKey: "schedule", labelKey: "urgentNotImportant", icon: Clock, color: "#f59e0b" },
  { key: "not_urgent_important", titleKey: "plan", labelKey: "notUrgentImportant", icon: Target, color: "#6366f1" },
  { key: "not_urgent_not_important", titleKey: "delegate", labelKey: "notUrgentNotImportant", icon: Circle, color: "#6b7280" },
];

function getQuadrantTasks(tasks: Task[], key: string): Task[] {
  return tasks.filter((t) => t.quadrant === key);
}

function QuadrantBox({ def, tasks }: { def: QuadrantDef; tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: def.key });
  const openForm = useTaskStore((s) => s.openForm);

  return (
    <div
      ref={setNodeRef}
      className={`${styles.quadrant} ${isOver ? styles.dropOver : ""}`}
      style={{ "--quad-color": def.color } as React.CSSProperties}
    >
      <div className={styles.qh}>
        <def.icon size={16} color={def.color} />
        <div className={styles.qhText}>
          <span className={styles.qhTitle}>{t(def.titleKey)}</span>
          <span className={styles.qhSub}>{t(def.labelKey)}</span>
        </div>
        <span className={styles.qhCount} style={{ background: `${def.color}16`, color: def.color }}>
          {tasks.length}
        </span>
      </div>

      <div className={styles.qBody}>
        {tasks.length === 0 ? (
          <p className={styles.empty}>{t("noTasksHere")}</p>
        ) : (
          tasks.map((t) => <TaskCard key={t.id} task={t} />)
        )}
      </div>

      <button className={styles.addBtn} onClick={() => openForm(null)}>
        <Plus size={14} /> {t("addTask")}
      </button>
    </div>
  );
}

export function MatrixPage() {
  useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const loading = useTaskStore((s) => s.loading);
  const page = useTaskStore((s) => s.page);
  const totalPages = useTaskStore((s) => s.totalPages);
  const setPage = useTaskStore((s) => s.setPage);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const fetchCategories = useCategoryStore((s) => s.fetchCategories);
  const changeQuadrant = useTaskStore((s) => s.changeQuadrant);
  const filters = useTaskStore((s) => s.filters);
  const setFilter = useTaskStore((s) => s.setFilter);
  const openForm = useTaskStore((s) => s.openForm);
  const [promoting, setPromoting] = useState(false);
  const [promotedCount, setPromotedCount] = useState(0);

  useEffect(() => {
    fetchCategories();
    fetchTasks();
  }, []);

  async function handleAutoPromote() {
    setPromoting(true);
    try {
      const res = await fetch("http://localhost:8000/api/tasks/auto-promote", { method: "POST" });
      if (res.ok) {
        const changed = await res.json();
        setPromotedCount(changed.length);
        fetchTasks();
        setTimeout(() => setPromotedCount(0), 3000);
      }
    } finally {
      setPromoting(false);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const taskId = Number(String(active.id).replace("task-", ""));
    const newQuadrant = String(over.id);
    if (isNaN(taskId)) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.quadrant === newQuadrant) return;
    changeQuadrant(taskId, newQuadrant);
  }

  return (
    <div>
      <div className={styles.topBar}>
        <div>
          <h1>{t("matrix")}</h1>
          <p className={styles.subtitle}>{t("dragHint")}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className={styles.promoteBtn} onClick={handleAutoPromote} disabled={promoting}>
            <Zap size={14} /> {t("autoPromote")}
          </button>
          <button className={styles.newBtn} onClick={() => openForm(null)}>
            <Plus size={16} /> {t("newTask")}
          </button>
        </div>
      </div>

      {promotedCount > 0 && (
        <div className={styles.toast}>
          {promotedCount} {t("promoted")}
        </div>
      )}

      <CategoryFilter />

      <div className={styles.searchRow}>
        <input
          className={styles.searchInput}
          type="text"
          placeholder={t("search")}
          value={filters.search}
          onChange={(e) => setFilter("search", e.target.value)}
        />
      </div>

      {loading ? (
        <p className={styles.loading}>{t("loading")}</p>
      ) : (
        <DndContext onDragEnd={handleDragEnd}>
          <div className={styles.grid}>
            {QUADRANTS.map((q) => (
              <QuadrantBox key={q.key} def={q} tasks={getQuadrantTasks(tasks, q.key)} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPage={setPage} />
          <DragOverlay />
        </DndContext>
      )}

      <TaskForm />
    </div>
  );
}
