import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  POOL_PHOTO,
  SPACE_PHOTOS,
} from "../config";
import { RoomCarousel } from "./RoomCarousel";
import styles from "./Chapters.module.css";

gsap.registerPlugin(ScrollTrigger);

function RevealBlock({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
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
  }, []);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

export function Chapters() {
  const poolImgRef = useRef<HTMLImageElement>(null);

  // Pool parallax
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !poolImgRef.current) return;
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
  }, []);

  return (
    <div className={styles.chapters}>
      {/* ── Pool ── */}
      <section id="pool" className={styles.section}>
        <div className={styles.container}>
          <RevealBlock className={styles.poolLayout}>
            <div className={styles.poolText}>
              <span className={styles.eyebrow}>Indoor pool</span>
              <h2 className={styles.chapterTitle}>Swim in the indoor pool</h2>
              <p className={styles.chapterBody}>
                The pool is indoors, framed by windows and wall art, with room
                beside it to sit and dry off.
              </p>
            </div>
            <div className={styles.poolImgWrap}>
              <img
                data-scroll-reveal="photo"
                ref={poolImgRef}
                src={POOL_PHOTO.src}
                srcSet={POOL_PHOTO.srcSet}
                sizes="(max-width: 1023px) 94vw, 600px"
                alt={POOL_PHOTO.alt}
                width={POOL_PHOTO.w}
                height={POOL_PHOTO.h}
                className={styles.poolImg}
                loading="lazy"
                decoding="async"
              />
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* ── Rooms ── */}
      <section id="rooms" className={`${styles.section} ${styles.rooms}`}>
        <div className={styles.container}>
          <RevealBlock>
            <span className={styles.eyebrow}>Where you&rsquo;ll sleep</span>
            <h2 className={styles.chapterTitle}>Rooms for the whole group</h2>
            <p className={styles.chapterBody}>
              Bedrooms with air conditioning, a desk and a study corner, and a
              bunk room with board games for the kids.
            </p>
          </RevealBlock>
          <RoomCarousel />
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
                  data-scroll-reveal="photo"
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="(max-width: 1023px) 94vw, 640px"
                  alt={photo.alt}
                  width={photo.w}
                  height={photo.h}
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

    </div>
  );
}
