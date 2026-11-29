import { BRAND, LOGO_SRC } from "../config";
import styles from "./Preloader.module.css";

interface PreloaderProps {
  counterRef: React.RefObject<HTMLSpanElement | null>;
}

export function Preloader({ counterRef }: PreloaderProps) {
  return (
    <div className={styles.preloader} data-intro="preloader" aria-hidden="true">
      <img className={styles.logo} src={LOGO_SRC} alt={BRAND} width="700" height="300" fetchPriority="high" />
      <span
        ref={counterRef}
        className={`${styles.counter} trim`}
        data-intro="counter"
      >
        00%
      </span>
    </div>
  );
}
