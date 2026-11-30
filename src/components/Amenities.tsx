import styles from "./Amenities.module.css";

const amenities = [
  { icon: "⌂", title: "5 Bedrooms", description: "A five-bedroom villa for group stays." },
  { icon: "≈", title: "Swimming Pool", description: "Enjoy a refreshing swim in the indoor pool." },
  { icon: "▱", title: "Spacious Lounge", description: "Bright shared lounge with sofa seating." },
  { icon: "◇", title: "Dining Area", description: "Dining tables for meals together." },
  { icon: "❄", title: "Air Conditioning", description: "Air-conditioned bedrooms shown in the photos." },
  { icon: "♧", title: "Garden Seating", description: "Palm-lined greenery and outdoor seating." },
  { icon: "⚄", title: "Indoor Games", description: "Board games and a bunk-bed room are pictured." },
  { icon: "✧", title: "Relaxing Views", description: "Green surroundings and sunset views." },
];

export function Amenities() {
  return (
    <section id="amenities" className={styles.section} aria-labelledby="amenities-heading">
      <div className={styles.container}>
        <h2 id="amenities-heading" className={styles.heading} data-scroll-reveal>
          Everything for a <em>comfortable stay.</em>
        </h2>
        <p className={styles.intro}>Simple comforts and shared spaces to make your time away feel easy.</p>
        <ul className={styles.grid} role="list">
          {amenities.map(({ icon, title, description }) => (
            <li key={title} className={styles.card} data-scroll-reveal>
              <span className={styles.icon} aria-hidden="true">{icon}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
