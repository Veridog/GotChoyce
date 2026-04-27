import { useEffect, useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";
import { useTaskStore } from "../hooks/useTasks";
import { useCategoryStore } from "../hooks/useCategories";
import { useI18n } from "../hooks/i18n";
import { TaskForm } from "../components/TaskForm";
import type { Task } from "../services/api";
import styles from "./CalendarPage.module.css";

export function CalendarPage() {
  const { t } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const fetchCategories = useCategoryStore((s) => s.fetchCategories);
  const openForm = useTaskStore((s) => s.openForm);

  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchCategories();
    fetchTasks();
  }, []);

  function renderHeader() {
    return (
      <div className={styles.header}>
        <button className={styles.navBtn} onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
          <ChevronLeft size={18} />
        </button>
        <h2 className={styles.monthTitle}>{format(currentMonth, "yyyy年 M月")}</h2>
        <button className={styles.navBtn} onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
          <ChevronRight size={18} />
        </button>
        <button className={styles.newBtn} onClick={() => openForm(null)}>
          <Plus size={14} /> {t("newTask")}
        </button>
      </div>
    );
  }

  function renderDays() {
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    return (
      <div className={styles.dayNames}>
        {days.map((d) => (
          <div key={d} className={styles.dayName}>
            {d}
          </div>
        ))}
      </div>
    );
  }

  function getTasksForDay(day: Date): Task[] {
    return tasks.filter((t) => t.due_date && isSameDay(new Date(t.due_date), day));
  }

  function renderCells() {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows: React.ReactNode[] = [];
    let days: React.ReactNode[] = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const dayTasks = getTasksForDay(day);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isTodayDay = isToday(day);
        days.push(
          <div
            key={day.toString()}
            className={`${styles.cell} ${!isCurrentMonth ? styles.otherMonth : ""} ${isTodayDay ? styles.today : ""}`}
          >
            <span className={styles.dayNum}>{format(day, "d")}</span>
            <div className={styles.taskDots}>
              {dayTasks.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className={styles.dot}
                  style={{ background: t.due_status === "overdue" ? "#ef4444" : t.due_status === "today" ? "#f59e0b" : "var(--color-primary)" }}
                  title={t.title}
                />
              ))}
              {dayTasks.length > 4 && <span className={styles.more}>+{dayTasks.length - 4}</span>}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toString()} className={styles.week}>
          {days}
        </div>
      );
      days = [];
    }
    return rows;
  }

  function renderDayList() {
    const today = new Date();
    const todayTasks = getTasksForDay(today);
    const upcoming = tasks.filter((t) => {
      if (!t.due_date) return false;
      const d = new Date(t.due_date);
      return d >= today && !isSameDay(d, today);
    }).sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime());

    return (
      <div className={styles.sidePanel}>
        <h3 className={styles.panelTitle}>今天 · {format(today, "M月d日")}</h3>
        {todayTasks.length === 0 ? (
          <p className={styles.panelEmpty}>今天没有截止的任务</p>
        ) : (
          <ul className={styles.panelList}>
            {todayTasks.map((t) => (
              <li key={t.id} className={styles.panelItem}>
                <span
                  className={styles.panelDot}
                  style={{ background: t.due_status === "overdue" ? "#ef4444" : "#f59e0b" }}
                />
                {t.title}
              </li>
            ))}
          </ul>
        )}

        <h3 className={styles.panelTitle} style={{ marginTop: 20 }}>
          即将到来
        </h3>
        {upcoming.length === 0 ? (
          <p className={styles.panelEmpty}>没有即将截止的任务</p>
        ) : (
          <ul className={styles.panelList}>
            {upcoming.slice(0, 8).map((t) => (
              <li key={t.id} className={styles.panelItem}>
                <span className={styles.panelDot} style={{ background: "var(--color-primary)" }} />
                <span className={styles.panelDate}>
                  {format(new Date(t.due_date!), "M/d")}
                </span>
                {t.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1>{t("calendar")}</h1>
      {renderHeader()}
      <div className={styles.layout}>
        <div className={styles.calendarMain}>
          {renderDays()}
          {renderCells()}
        </div>
        {renderDayList()}
      </div>
      <TaskForm />
    </div>
  );
}
