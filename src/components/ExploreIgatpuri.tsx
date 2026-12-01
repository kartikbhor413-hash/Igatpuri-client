import styles from "./ExploreIgatpuri.module.css";

const places = [
  { name: "Tringalwadi Fort", description: "A hilltop fort with views across the Sahyadri." },
  { name: "Ghatandevi Temple", description: "A temple set among the peaks of the Western Ghats." },
  { name: "Vihigaon Waterfall", description: "A seasonal waterfall surrounded by forest and rocky cliffs." },
];

export function ExploreIgatpuri() {
  return (
    <>
      <section className={styles.editorial} aria-labelledby="editorial-title">
        <h2 id="editorial-title" data-scroll-reveal="heading">
          A slower morning.<br /><em>More time together.</em>
        </h2>
      </section>
      <section className={styles.nearby} aria-labelledby="nearby-title">
        <div className={styles.container}>
          <h2 id="nearby-title" data-scroll-reveal="heading">Around Igatpuri</h2>
          <p>Set in Igatpuri in Maharashtra’s Nashik district, our five-bedroom villa makes a weekend base for families and friends travelling from Mumbai.</p>
          <ul className={styles.grid}>
            {places.map(({ name, description }) => (
              <li key={name} className={styles.card} data-scroll-reveal>
                <h3>{name}</h3>
                <p>{description}</p>
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name + ", Maharashtra")}`}
                  aria-label={`Get directions to ${name}`}>
                  Directions <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
