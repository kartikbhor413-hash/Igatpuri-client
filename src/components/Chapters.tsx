import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  POOL_PHOTO,
  ROOM_PHOTOS,
  SPACE_PHOTOS,
  OUTDOOR_PAIR,
  OUTDOOR_WIDE,
} from "../config";
import styles from "./Chapters.module.css";

gsap.registerPlugin(ScrollTrigger);

function RevealBlock({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    });
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div ref={ref} className={className} style={{ ...(style ?? {}), ...(reduced ? {} : { opacity: 0 }) }}>
      {children}
    </div>
  );
}

export function Chapters() {
  const rowRef = useRef<HTMLDivElement>(null);
  const poolImgRef = useRef<HTMLImageElement>(null);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Rooms scroller prev/next
  const scrollRow = (dir: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector(`.${styles.roomCard}`) as HTMLElement | null;
    if (!card) return;
    const cardW = card.offsetWidth + 24; // gap approx
    row.scrollBy({ left: dir * cardW, behavior: "smooth" });
  };

  // Pool parallax
  useEffect(() => {
    if (reduced || !poolImgRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        poolImgRef.current,
        { yPercent: -8 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: poolImgRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
    return () => ctx.revert();
  }, [reduced]);

  return (
    <div className={styles.chapters}>
      {/* ── Pool ── */}
      <section id="pool" className={styles.section}>
        <div className={styles.container}>
          <RevealBlock className={styles.poolLayout}>
            <div className={styles.poolText}>
              <span className={styles.eyebrow}>Indoor pool</span>
              <h2 className={styles.chapterTitle}>Swim whenever you like</h2>
              <p className={styles.chapterBody}>
                The pool is indoors, framed by windows and wall art, with room
                beside it to sit and dry off.
              </p>
            </div>
            <div className={styles.poolImgWrap}>
              <img
                ref={poolImgRef}
                src={POOL_PHOTO.src}
                alt={POOL_PHOTO.caption}
                className={styles.poolImg}
                loading="lazy"
                decoding="async"
              />
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* ── Rooms ── */}
      <section id="rooms" className={styles.section}>
        <div className={styles.container}>
          <RevealBlock>
            <span className={styles.eyebrow}>Where you&rsquo;ll sleep</span>
            <h2 className={styles.chapterTitle}>Rooms for the whole group</h2>
            <p className={styles.chapterBody}>
              Bedrooms with air conditioning, a desk and a study corner, and a
              bunk room with board games for the kids.
            </p>
          </RevealBlock>
          <div className={styles.roomsRow}>
            <button
              className={styles.scrollBtn}
              onClick={() => scrollRow(-1)}
              aria-label="Previous room"
            >
              ←
            </button>
            <div
              ref={rowRef}
              className={styles.roomScroller}
              tabIndex={0}
              role="region"
              aria-label="Room photos"
            >
              {ROOM_PHOTOS.map((photo) => (
                <div key={photo.file} className={styles.roomCard}>
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    className={styles.roomImg}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className={styles.caption}>{photo.caption}</span>
                </div>
              ))}
            </div>
            <button
              className={styles.scrollBtn}
              onClick={() => scrollRow(1)}
              aria-label="Next room"
            >
              →
            </button>
          </div>
        </div>
      </section>

      {/* ── Shared spaces ── */}
      <section id="spaces" className={styles.section}>
        <div className={styles.container}>
          <RevealBlock>
            <span className={styles.eyebrow}>Living and dining</span>
            <h2 className={styles.chapterTitle}>Space to share a meal</h2>
          </RevealBlock>
          <div className={styles.spacesGrid}>
            {SPACE_PHOTOS.map(({ photo, span }) => (
              <RevealBlock
                key={photo.file}
                className={styles.spaceItem}
                style={{ "--col-span": span } as React.CSSProperties}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className={styles.spaceImg}
                  loading="lazy"
                  decoding="async"
                />
                <span className={styles.caption}>{photo.caption}</span>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* ── Outdoors ── */}
      <section id="outdoors" className={styles.section}>
        <div className={styles.container}>
          <RevealBlock>
            <span className={styles.eyebrow}>Outside</span>
            <h2 className={styles.chapterTitle}>Garden, courtyard and sunsets</h2>
          </RevealBlock>
          <RevealBlock className={styles.outdoorPair}>
            {OUTDOOR_PAIR.map((photo) => (
              <div key={`${photo.file}-out`} className={styles.outdoorCard}>
                <img
                  src={photo.src}
                  alt={photo.caption}
                  className={styles.outdoorImg}
                  loading="lazy"
                  decoding="async"
                />
                <span className={styles.caption}>{photo.caption}</span>
              </div>
            ))}
          </RevealBlock>
          <RevealBlock>
            <div className={styles.outdoorWide}>
              <img
                src={OUTDOOR_WIDE.src}
                alt={OUTDOOR_WIDE.caption}
                className={styles.outdoorWideImg}
                loading="lazy"
                decoding="async"
              />
              <span className={styles.caption}>{OUTDOOR_WIDE.caption}</span>
            </div>
          </RevealBlock>
        </div>
      </section>
    </div>
  );
}
