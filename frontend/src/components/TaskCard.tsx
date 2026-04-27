import { memo } from "react";
import { Check, Edit2, Trash2, GripVertical, AlertCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { useDraggable } from "@dnd-kit/core";
import { useI18n, t } from "../hooks/i18n";
import type { Task } from "../services/api";
import { useTaskStore } from "../hooks/useTasks";
import styles from "./TaskCard.module.css";

interface Props {
  task: Task;
}

const QUADRANT_KEYS = [
  "urgentImportant",
  "urgentNotImportant",
  "notUrgentImportant",
  "notUrgentNotImportant",
] as const;

const QUADRANT_VALUES = [
  "urgent_important",
  "urgent_not_important",
  "not_urgent_important",
  "not_urgent_not_important",
] as const;

type QKey = (typeof QUADRANT_KEYS)[number];
type QValue = (typeof QUADRANT_VALUES)[number];

const Q_MAP: Record<QValue, QKey> = {
  urgent_important: "urgentImportant",
  urgent_not_important: "urgentNotImportant",
  not_urgent_important: "notUrgentImportant",
  not_urgent_not_important: "notUrgentNotImportant",
};

const DUE_STATUS_KEYS: Record<string, string> = {
  overdue: "overdue",
  today: "today",
  tomorrow: "tomorrow",
};

export const TaskCard = memo(function TaskCard({ task }: Props) {
  useI18n();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `task-${task.id}`,
    data: { task },
  });
  const openForm = useTaskStore((s) => s.openForm);
  const toggleComplete = useTaskStore((s) => s.toggleComplete);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const changeQuadrant = useTaskStore((s) => s.changeQuadrant);

  const completed = task.is_completed;
  const dueKey = DUE_STATUS_KEYS[task.due_status];
  const isUrgent = task.due_status === "overdue" || task.due_status === "today";

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 50 : undefined,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      className={`${styles.card} ${completed ? styles.completed : ""} ${isDragging ? styles.dragging : ""}`}
      style={style}
    >
      <div className={styles.top} {...listeners} {...attributes}>
        <button
          className={`${styles.checkbox} ${completed ? styles.checked : ""}`}
          onClick={(e) => { e.stopPropagation(); toggleComplete(task.id, completed); }}
          title="Toggle complete"
        >
          {completed && <Check size={14} />}
        </button>

        <div className={styles.body}>
          <span className={styles.title}>{task.title}</span>
          {task.description && (
            <span className={styles.desc}>{task.description}</span>
          )}
        </div>

        <div className={styles.actions}>
          <select
            className={styles.quadrantSelect}
            value={task.quadrant}
            onChange={(e) => { e.stopPropagation(); changeQuadrant(task.id, e.target.value); }}
            title="Move to quadrant"
          >
            {QUADRANT_VALUES.map((v, i) => (
              <option key={v} value={v}>
                {t(QUADRANT_KEYS[i])}
              </option>
            ))}
          </select>

          <button
            className={styles.iconBtn}
            onClick={(e) => { e.stopPropagation(); openForm(task); }}
            title={t("editTask")}
          >
            <Edit2 size={15} />
          </button>
          <button
            className={styles.iconBtn}
            onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
          <GripVertical size={14} className={styles.grip} />
        </div>
      </div>

      <div className={styles.meta}>
        {task.due_date && (
          <span className={`${styles.due} ${isUrgent ? styles.dueUrgent : ""}`}>
            {format(new Date(task.due_date), "MMM d, yyyy")}
          </span>
        )}
        {dueKey && !completed && (
          <span className={`${styles.badge} ${isUrgent ? styles.badgeUrgent : styles.badgeWarn}`}>
            {isUrgent ? <AlertCircle size={12} /> : <Clock size={12} />}
            {t(dueKey as "overdue")}
          </span>
        )}
        <span className={styles.quadrantBadge}>
          {t(Q_MAP[task.quadrant as QValue])}
        </span>
      </div>
    </div>
  );
});
