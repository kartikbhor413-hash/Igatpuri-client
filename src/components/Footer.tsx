import { BRAND, getPhoto, IGATPURI_MAP_URL, LOGO_SRC, VILLA_EMAIL, VILLA_INSTAGRAM_URL, VILLA_PHONE, VILLA_TEL, villaWhatsAppUrl } from "../config";
import styles from "./Footer.module.css";

const footerPhotos = [
  "photo-01.jpg", "photo-02.jpg", "photo-08.jpg",
  "photo-07.jpg", "photo-06.jpg", "photo-03.jpg",
].map(getPhoto);
const currentYear = String(new Date().getFullYear());

export function Footer({ year = currentYear }: { year?: string }) {
  function backToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    const homeLinks = document.querySelectorAll<HTMLAnchorElement>('nav a[href="#overview"]');
    Array.from(homeLinks).find((link) => link.getClientRects().length)?.focus({ preventScroll: true });
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          <div data-scroll-reveal>
            <img className={styles.brand} src={LOGO_SRC} alt={BRAND} width="700" height="300" loading="lazy" decoding="async" />
            <a className={styles.locationLink} href={IGATPURI_MAP_URL}>View the villa on Google Maps</a>
          </div>
          <nav aria-label="Footer navigation" data-scroll-reveal>
            <h2>Links</h2>
            <ul className={styles.links}>
              <li><a href="#overview" onClick={(event) => { event.preventDefault(); backToTop(); }}>Home</a></li>
              <li><a href="#rooms">Rooms</a></li>
              <li><a href="#amenities">Amenities</a></li>
              <li><a href="#gallery">Gallery</a></li>
              <li><a href="#footer-contact">Contact</a></li>
            </ul>
          </nav>
          <div id="footer-contact" data-scroll-reveal>
            <h2>Contact</h2>
            <ul className={styles.links}>
              <li>Igatpuri, Nashik, Maharashtra</li>
              <li><a href={VILLA_TEL}>{VILLA_PHONE}</a></li>
              <li><a href={`mailto:${VILLA_EMAIL}`}>{VILLA_EMAIL}</a></li>
              <li><a href={villaWhatsAppUrl()}>Enquire on WhatsApp</a></li>
              <li><a href="/reserve/">Reserve your stay</a></li>
              <li><a href={IGATPURI_MAP_URL}>View the villa on Google Maps</a></li>
            </ul>
          </div>
          <div>
            <h2 data-scroll-reveal="heading">Latest photos</h2>
            <a href="#gallery" className={styles.photos} aria-label="View the villa photo gallery">
              {footerPhotos.map((photo) => (
                <img key={photo.file} src={photo.src} srcSet={photo.srcSet} sizes="120px" alt={photo.alt} width={photo.w} height={photo.h} loading="lazy" decoding="async" data-scroll-reveal="photo" />
              ))}
            </a>
            <a className={styles.instagramLink} href={VILLA_INSTAGRAM_URL}>Follow us on Instagram</a>
          </div>
        </div>
        <p className={styles.wordmark} data-scroll-reveal="heading" aria-hidden="true">Nature&rsquo;s Trail</p>
        <div className={styles.bottom} data-scroll-reveal>
          <small>© {year} {BRAND}</small>
          <button className={styles.top} type="button" onClick={backToTop} aria-label="Back to top">↑</button>
        </div>
      </div>
    </footer>
  );
}
