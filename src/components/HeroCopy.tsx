import { LOGO_SRC } from "../config";
import { Words } from "./Words";
import styles from "./HeroCopy.module.css";

export function HeroCopy({ onGallery }: { onGallery: () => void }) {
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
          <a className={styles.primary} href="/reserve">Reserve Your Stay</a>
          <button type="button" className={styles.secondary} onClick={onGallery}>View Gallery</button>
        </div>
      </div>
    </div>
  );
}
