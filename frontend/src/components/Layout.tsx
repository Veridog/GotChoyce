import { Outlet, NavLink } from "react-router-dom";
import { LayoutDashboard, Grid3x3, Calendar, Settings } from "lucide-react";
import { useI18n } from "../hooks/i18n";
import styles from "./Layout.module.css";

const navItems = [
  { to: "/", label: "overview" as const, icon: LayoutDashboard },
  { to: "/matrix", label: "matrix" as const, icon: Grid3x3 },
  { to: "/calendar", label: "calendar" as const, icon: Calendar },
  { to: "/settings", label: "settings" as const, icon: Settings },
];

export function Layout() {
  const { t } = useI18n();
  return (
    <div className={styles.wrapper}>
      <nav className={styles.sidebar}>
        <div className={styles.brand}>{t("app")}</div>
        <ul className={styles.nav}>
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.active : ""}`
                }
              >
                <Icon size={18} />
                <span>{t(label)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
