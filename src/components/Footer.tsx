import { BRAND, LOGO_SRC } from "../config";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <img className={styles.brand} src={LOGO_SRC} alt={BRAND} width="700" height="300" loading="lazy" decoding="async" />
        <span className={styles.sub}>5 BHK villa stay</span>
        <span className={styles.note}>Photos are from the villa&rsquo;s own listing.</span>
      </div>
    </footer>
  );
}
