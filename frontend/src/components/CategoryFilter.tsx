import { useCategoryStore } from "../hooks/useCategories";
import { useTaskStore } from "../hooks/useTasks";
import { useI18n } from "../hooks/i18n";
import { Tag, X } from "lucide-react";
import styles from "./CategoryFilter.module.css";

export function CategoryFilter() {
  const { t } = useI18n();
  const categories = useCategoryStore((s) => s.categories);
  const selectedId = useCategoryStore((s) => s.selectedId);
  const selectCategory = useCategoryStore((s) => s.selectCategory);
  const setFilter = useTaskStore((s) => s.setFilter);

  return (
    <div className={styles.wrapper}>
      <Tag size={14} className={styles.icon} />
      <button
        className={`${styles.chip} ${selectedId === null ? styles.active : ""}`}
        onClick={() => {
          selectCategory(null);
          setFilter("categoryId", null);
        }}
      >
        {t("all")}
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          className={`${styles.chip} ${selectedId === c.id ? styles.active : ""}`}
          style={{
            "--chip-color": c.color,
            "--chip-bg": `${c.color}18`,
          } as React.CSSProperties}
          onClick={() => {
            selectCategory(c.id);
            setFilter("categoryId", c.id);
          }}
        >
          <span className={styles.dot} style={{ background: c.color }} />
          {c.name}
        </button>
      ))}
      {selectedId !== null && (
        <button
          className={styles.clear}
          onClick={() => {
            selectCategory(null);
            setFilter("categoryId", null);
          }}
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}
