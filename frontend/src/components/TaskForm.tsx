import { useState, useEffect, type FormEvent } from "react";
import { X } from "lucide-react";
import { useTaskStore } from "../hooks/useTasks";
import { useCategoryStore } from "../hooks/useCategories";
import { useI18n } from "../hooks/i18n";
import type { Task } from "../services/api";
import styles from "./TaskForm.module.css";

export function TaskForm() {
  const { t } = useI18n();
  const formOpen = useTaskStore((s) => s.formOpen);
  const selectedTask = useTaskStore((s) => s.selectedTask);
  const closeForm = useTaskStore((s) => s.closeForm);
  const createTask = useTaskStore((s) => s.createTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const categories = useCategoryStore((s) => s.categories);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [quadrant, setQuadrant] = useState("not_urgent_not_important");
  const [priority, setPriority] = useState(0);
  const [dueDate, setDueDate] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState("daily");
  const [categoryId, setCategoryId] = useState<number | null>(null);

  useEffect(() => {
    if (selectedTask) {
      setTitle(selectedTask.title);
      setDescription(selectedTask.description);
      setQuadrant(selectedTask.quadrant);
      setPriority(selectedTask.priority);
      setDueDate(selectedTask.due_date ? selectedTask.due_date.slice(0, 10) : "");
      setIsRecurring(selectedTask.is_recurring);
      setRecurrenceType(selectedTask.recurrence_type || "daily");
      setCategoryId(selectedTask.category_id);
    } else {
      setTitle("");
      setDescription("");
      setQuadrant("not_urgent_not_important");
      setPriority(0);
      setDueDate("");
      setIsRecurring(false);
      setRecurrenceType("daily");
      setCategoryId(null);
    }
  }, [selectedTask, formOpen]);

  if (!formOpen) return null;

  const isEdit = !!selectedTask;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const payload: Partial<Task> = {
      title,
      description,
      quadrant,
      priority,
      due_date: dueDate ? new Date(dueDate).toISOString() : undefined,
      is_recurring: isRecurring,
      recurrence_type: isRecurring ? recurrenceType : undefined,
      category_id: categoryId ?? undefined,
    };
    if (isEdit) {
      await updateTask(selectedTask!.id, payload);
    } else {
      await createTask(payload);
    }
    closeForm();
  }

  return (
    <div className={styles.overlay} onClick={closeForm}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>{isEdit ? t("editTask") : t("newTask")}</h2>
          <button className={styles.closeBtn} onClick={closeForm}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label className={styles.label}>
            {t("title")}
            <input
              className={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("titlePlaceholder")}
              required
              autoFocus
            />
          </label>

          <label className={styles.label}>
            {t("description")}
            <textarea
              className={styles.textarea}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("descPlaceholder")}
              rows={3}
            />
          </label>

          <div className={styles.row}>
            <label className={styles.label}>
              {t("quadrant")}
              <select
                className={styles.select}
                value={quadrant}
                onChange={(e) => setQuadrant(e.target.value)}
              >
                <option value="urgent_important">{t("urgentImportant")}</option>
                <option value="urgent_not_important">{t("urgentNotImportant")}</option>
                <option value="not_urgent_important">{t("notUrgentImportant")}</option>
                <option value="not_urgent_not_important">{t("notUrgentNotImportant")}</option>
              </select>
            </label>

            <label className={styles.label}>
              {t("category")}
              <select
                className={styles.select}
                value={categoryId ?? ""}
                onChange={(e) =>
                  setCategoryId(e.target.value ? Number(e.target.value) : null)
                }
              >
                <option value="">{t("none")}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.row}>
            <label className={styles.label}>
              {t("priority")}
              <input
                className={styles.input}
                type="range"
                min={0}
                max={10}
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
              />
              <span className={styles.rangeValue}>{priority}</span>
            </label>

            <label className={styles.label}>
              {t("dueDate")}
              <input
                className={styles.input}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </label>
          </div>

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
            />
            <span>{t("recurring")}</span>
          </label>

          {isRecurring && (
            <div className={styles.row}>
              <label className={styles.label}>
                {t("recurring")}
                <select
                  className={styles.select}
                  value={recurrenceType}
                  onChange={(e) => setRecurrenceType(e.target.value)}
                >
                  <option value="daily">{t("daily")}</option>
                  <option value="weekly">{t("weekly")}</option>
                  <option value="monthly">{t("monthly")}</option>
                </select>
              </label>
            </div>
          )}

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={closeForm}>
              {t("cancel")}
            </button>
            <button type="submit" className={styles.submitBtn}>
              {isEdit ? t("saveChanges") : t("save")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
