import { type MouseEvent } from "react";
import { BRAND, IGATPURI_MAP_URL, LOGO_SRC, navLinks, type NavActive } from "../config";
import styles from "./Nav.module.css";

export type NavTheme = "light" | "dark";

interface NavProps {
  theme: NavTheme;
  active: NavActive;
  onNavigate: (target: NavActive) => void;
}

export function Nav({ theme, active, onNavigate }: NavProps) {
  function navigate(event: MouseEvent<HTMLAnchorElement>, target: NavActive) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onNavigate(target);
  }

  return (
    <nav className={`${styles.nav} ${styles[theme]}`} data-intro="nav" aria-label="Primary">
      <a href="#overview" className={styles.brand} onClick={(event) => navigate(event, "overview")}>
        <img src={LOGO_SRC} alt={BRAND + " home"} width="700" height="300" />
      </a>

      <div className={styles.pill}>
        {navLinks.filter((link) => link.primary).map(({ id, label }) => (
          <a key={id} href={`#${id}`} className={styles.link}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => navigate(event, id)}>
            {label}
          </a>
        ))}
        <a href={IGATPURI_MAP_URL} className={styles.link}>Location</a>
        <a href="/reserve/" className={styles.link}>Book</a>
      </div>

    </nav>
  );
}
