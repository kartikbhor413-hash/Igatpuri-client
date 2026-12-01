import { LOGO_SRC } from "../config";
import { Words } from "./Words";
import styles from "./HeroCopy.module.css";

export function HeroCopy({ onGallery, onScrollDown }: { onGallery: () => void; onScrollDown: () => void }) {
  return (
    <div className={styles.heroCopy} data-layer="heroCopy">
      <div className={styles.content}>
        <div className={styles.badge} data-intro="badge">
          <img src={LOGO_SRC} alt="Nature 5 BHK Villa" width="700" height="300" />
          <p>5 BHK Villa &middot; Indoor Pool &middot; Garden</p>
        </div>
        <h1 className={styles.headline}>
          <span><Words text="A villa for" /></span>{" "}
          <span><Words text="time" /> <em><Words text="together." /></em></span>
        </h1>
        <p className={styles.lead} data-intro="lead">
          Slow down with family and friends in a five-bedroom villa with an indoor pool, bright rooms, and a green garden.
        </p>
        <div className={styles.buttons} data-intro="buttons">
          <div className={styles.actions}>
            <a className={styles.action} href="/reserve/">Book Now</a>
            <button type="button" className={styles.action} onClick={onGallery}>View Gallery</button>
          </div>
          <button type="button" className={styles.scrollDown} onClick={onScrollDown}>
            Scroll down <span aria-hidden="true">↓</span>
          </button>
        </div>
      </div>
    </div>
  );
}
