import { useState, useSyncExternalStore } from "react";
import { LOGO_SRC, VILLA_ENQUIRY_MESSAGE, VILLA_PHONE, VILLA_TEL, villaWhatsAppUrl } from "../config";
import styles from "./Reserve.module.css";

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fullDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "full" });
const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

function firstOfMonth(date: Date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

function localDateKey() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
}

function subscribeToDate(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

export function Reserve({ buildDate }: { buildDate?: string }) {
  const dateKey = useSyncExternalStore(subscribeToDate, localDateKey, () => buildDate ?? localDateKey());
  const [year, monthNumber, date] = dateKey.split("-").map(Number);
  const today = new Date(year, monthNumber - 1, date);
  const [selectedMonth, setMonth] = useState<Date | null>(null);
  const month = selectedMonth ?? firstOfMonth(today);
  const [checkIn, setCheckIn] = useState<Date | null>(null);
  const [checkOut, setCheckOut] = useState<Date | null>(null);
  const [guests, setGuests] = useState(2);
  const startDay = month.getDay();
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const nights = checkIn && checkOut
    ? Math.round((checkOut.getTime() - checkIn.getTime()) / 86_400_000)
    : 0;
  const request = [
    VILLA_ENQUIRY_MESSAGE,
    "",
    `Guests: ${guests}`,
    checkIn && `Check-in: ${shortDate.format(checkIn)}`,
    checkOut && `Check-out: ${shortDate.format(checkOut)}`,
    nights > 0 && `Nights: ${nights}`,
    "Please confirm availability and the total rate.",
  ].filter((line) => typeof line === "string").join("\n");

  function selectDate(day: Date) {
    if (!checkIn || checkOut || day <= checkIn) {
      setCheckIn(day);
      setCheckOut(null);
    } else {
      setCheckOut(day);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a href="/" aria-label="Back to the villa"><img src={LOGO_SRC} alt="" width="700" height="300" /></a>
        <a href="/" className={styles.back}>Back to the villa</a>
      </header>
      <div className={styles.content}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Reserve your stay in Igatpuri</p>
          <h1>Plan your <em>stay</em></h1>
        </div>

        <section className={styles.panel} aria-labelledby="date-heading">
          <h2 id="date-heading" className={styles.eyebrow}>Select your dates</h2>
          <div className={styles.monthBar}>
            <p aria-live="polite">{monthLabel.format(month)}</p>
            <div className={styles.controls}>
              <button type="button" aria-label="Previous month" disabled={month <= firstOfMonth(today)}
                onClick={() => setMonth(firstOfMonth(month, -1))}>‹</button>
              <button type="button" aria-label="Next month" onClick={() => setMonth(firstOfMonth(month, 1))}>›</button>
            </div>
          </div>
          <div className={styles.calendar}>
            {weekdays.map((day) => <span className={styles.weekday} key={day}>{day}</span>)}
            {Array.from({ length: startDay }, (_, i) => <span key={`blank-${i}`} />)}
            {Array.from({ length: dayCount }, (_, i) => {
              const day = new Date(month.getFullYear(), month.getMonth(), i + 1);
              const selected = day.getTime() === checkIn?.getTime() || day.getTime() === checkOut?.getTime();
              const inRange = checkIn && checkOut && day > checkIn && day < checkOut;
              return <button type="button" className={styles.day} key={i} disabled={day < today}
                aria-label={fullDate.format(day)} aria-pressed={selected} data-in-range={inRange || undefined}
                onClick={() => selectDate(day)}>{i + 1}</button>;
            })}
          </div>
          <p className={styles.hint} aria-live="polite">
            {checkIn && !checkOut ? "Choose a check-out date." : "Choose your check-in and check-out dates."}
          </p>
          <div className={styles.dates}>
            <span>Check-in <strong>{checkIn ? shortDate.format(checkIn) : "Select date"}</strong></span>
            <span>Check-out <strong>{checkOut ? shortDate.format(checkOut) : "Select date"}</strong></span>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.guests}`} aria-labelledby="guest-heading">
          <div>
            <h2 id="guest-heading" className={styles.eyebrow}>Guests</h2>
            <p aria-live="polite">{guests}</p>
          </div>
          <div className={styles.controls}>
            <button type="button" aria-label="Remove one guest" disabled={guests <= 1}
              onClick={() => setGuests(guests - 1)}>−</button>
            <button type="button" aria-label="Add one guest" onClick={() => setGuests(guests + 1)}>+</button>
          </div>
        </section>

        <section className={`${styles.panel} ${styles.summary}`} aria-labelledby="summary-heading">
          <h2 id="summary-heading" className={styles.eyebrow}>Stay summary</h2>
          <p>{nights ? `${nights} ${nights === 1 ? "night" : "nights"} · ${guests} ${guests === 1 ? "guest" : "guests"}` : "Select your dates to see your stay summary."}</p>
          <p className={styles.hint}>Rates and availability are confirmed by the villa host.</p>
        </section>

        <details className={styles.preview}>
          <summary>Preview WhatsApp message</summary>
          <p>{request}</p>
        </details>
        <a className={styles.enquire} href={villaWhatsAppUrl(request)}>
          Enquire on WhatsApp
        </a>
        <p className={styles.hint}>
          Send the prefilled message in WhatsApp or call <a href={VILLA_TEL}>{VILLA_PHONE}</a>.
        </p>
      </div>
    </main>
  );
}
