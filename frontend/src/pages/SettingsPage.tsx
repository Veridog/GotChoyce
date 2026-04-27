import { useEffect, useState, type FormEvent } from "react";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { useCategoryStore } from "../hooks/useCategories";
import { useI18n } from "../hooks/i18n";
import styles from "./SettingsPage.module.css";

export function SettingsPage() {
  const { t, lang, setLang } = useI18n();
  const categories = useCategoryStore((s) => s.categories);
  const fetchCategories = useCategoryStore((s) => s.fetchCategories);
  const createCategory = useCategoryStore((s) => s.createCategory);
  const updateCategory = useCategoryStore((s) => s.updateCategory);
  const deleteCategory = useCategoryStore((s) => s.deleteCategory);

  const [name, setName] = useState("");
  const [color, setColor] = useState("#6366f1");
  const [editing, setEditing] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("#6366f1");

  useEffect(() => {
    fetchCategories();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createCategory({ name: name.trim(), color });
    setName("");
    setColor("#6366f1");
  }

  function startEdit(id: number, n: string, c: string) {
    setEditing(id);
    setEditName(n);
    setEditColor(c);
  }

  function cancelEdit() {
    setEditing(null);
  }

  async function saveEdit(id: number) {
    await updateCategory(id, { name: editName.trim(), color: editColor });
    setEditing(null);
  }

  return (
    <div>
      <h1>{t("settings")}</h1>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{t("language")}</h3>
        <div className={styles.langSwitch}>
          <button
            className={`${styles.langBtn} ${lang === "zh" ? styles.langActive : ""}`}
            onClick={() => setLang("zh")}
          >
            {t("chinese")}
          </button>
          <button
            className={`${styles.langBtn} ${lang === "en" ? styles.langActive : ""}`}
            onClick={() => setLang("en")}
          >
            {t("english")}
          </button>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{t("categories")}</h3>

      <form onSubmit={handleCreate} className={styles.addForm}>
        <input
          className={styles.input}
          placeholder={t("categoryName")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
        />
        <input
          type="color"
          className={styles.colorInput}
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        <button type="submit" className={styles.addBtn}>
          <Plus size={14} /> {t("newCategory")}
        </button>
      </form>

      <ul className={styles.list}>
        {categories.map((c) => (
          <li key={c.id} className={styles.item}>
            {editing === c.id ? (
              <>
                <input
                  className={styles.input}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <input
                  type="color"
                  className={styles.colorInput}
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                />
                <button className={styles.saveBtn} onClick={() => saveEdit(c.id)}>
                  {t("saveChanges")}
                </button>
                <button className={styles.cancelBtn} onClick={cancelEdit}>
                  {t("cancel")}
                </button>
              </>
            ) : (
              <>
                <span className={styles.swatch} style={{ background: c.color }} />
                <span className={styles.categoryName}>{c.name}</span>
                <div className={styles.itemActions}>
                  <button className={styles.iconBtn} onClick={() => startEdit(c.id, c.name, c.color)}>
                    <Edit2 size={14} />
                  </button>
                  <button className={styles.iconBtn} onClick={() => deleteCategory(c.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
