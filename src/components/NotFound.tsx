import { BRAND, LOGO_SRC } from "../config";
import styles from "./NotFound.module.css";

export function NotFound() {
  return (
    <main className={styles.page}>
      <img src={LOGO_SRC} alt={BRAND} width="700" height="300" />
      <p className={styles.code}>404</p>
      <h1>Page not found</h1>
      <p>The page you’re looking for may have moved.</p>
      <div className={styles.links}>
        <a href="/">Back to the villa</a>
        <a href="/reserve/">Reserve your stay</a>
      </div>
    </main>
  );
}
