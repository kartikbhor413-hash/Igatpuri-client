import { LOGO_SRC } from "../config";
import styles from "./Preloader.module.css";

export function Preloader() {
  return (
    <div className={styles.preloader} aria-hidden="true">
      <img className={styles.logo} src={LOGO_SRC} alt="" width="700" height="300" />
    </div>
  );
}
