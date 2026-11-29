import { type MouseEvent } from "react";
import { LOGO_SRC } from "../config";
import styles from "./Nav.module.css";

export type NavTheme = "light" | "dark";

export const navLinks = [
  { id: "overview", label: "Overview", primary: true },
  { id: "highlights", label: "Highlights", primary: true },
  { id: "pool", label: "Pool", primary: true },
  { id: "rooms", label: "Rooms", primary: true },
  { id: "spaces", label: "Shared spaces", primary: false },
  { id: "outdoors", label: "Outdoors", primary: false },
  { id: "gallery", label: "Gallery", primary: true },
] as const;

export type NavActive = (typeof navLinks)[number]["id"];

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
        <img src={LOGO_SRC} alt="Nature 5 BHK Villa â€” home" width="700" height="300" />
      </a>

      <div className={styles.pill}>
        {navLinks.filter((link) => link.primary).map(({ id, label }) => (
          <a key={id} href={`#${id}`} className={styles.link}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => navigate(event, id)}>
            {label}
          </a>
        ))}
      </div>

    </nav>
  );
}
