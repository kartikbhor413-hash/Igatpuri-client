import { useState, useEffect, useRef, useCallback, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PHOTOS } from "../config";
import styles from "./Gallery.module.css";

gsap.registerPlugin(ScrollTrigger);

interface LightboxState {
  open: boolean;
  index: number;
  zoom: number;
}

export function Gallery() {
  const [lb, setLb] = useState<LightboxState>({ open: false, index: 0, zoom: 1 });
  const lbRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const openedFrom = useRef(0);
  const zoomViewport = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const media = gsap.matchMedia();

    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      compact: "(max-width: 1023px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const compact = conditions.compact;
      const columns = compact ? 2 : 3;
      const cells = Array.from(grid.children);

      for (let start = 0; start < cells.length; start += columns) {
        const row = cells.slice(start, start + columns);
        const cards = row.map((cell) => cell.firstElementChild);
        const middle = (row.length - 1) / 2;
        const direction = start / columns % 2 === 0 ? 1 : -1;

        gsap.fromTo(cards, {
          xPercent: (index) => (middle - index) * (compact ? 40 : 65),
          yPercent: (index) => 25 + (index - middle) * 18 * direction,
          rotation: (index) => (index - middle) * (compact ? 12 : 21) * direction,
          scale: compact ? 0.84 : 0.78,
          opacity: 0.45,
        }, {
          xPercent: 0,
          yPercent: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: {
            trigger: row[0],
            start: "top 96%",
            end: "top 62%",
            scrub: 0.3,
          },
        });
      }
    });

    return () => media.revert();
  }, []);

  const openLb = useCallback((index: number) => {
    openedFrom.current = index;
    setLb({ open: true, index, zoom: 1 });
  }, []);

  const closeLb = useCallback(() => {
    setLb((s) => ({ ...s, open: false }));
    requestAnimationFrame(() => triggerRefs.current.get(openedFrom.current)?.focus({ preventScroll: true }));
  }, []);

  const prevPhoto = useCallback(() => {
    setLb((s) => ({ ...s, index: (s.index - 1 + PHOTOS.length) % PHOTOS.length, zoom: 1 }));
  }, []);

  const nextPhoto = useCallback(() => {
    setLb((s) => ({ ...s, index: (s.index + 1) % PHOTOS.length, zoom: 1 }));
  }, []);

  const changeZoom = useCallback((amount: number) => {
    setLb((s) => ({ ...s, zoom: gsap.utils.clamp(1, 3, s.zoom + amount) }));
  }, []);

  useEffect(() => {
    const pane = zoomViewport.current;
    if (pane) pane.scrollTo((pane.scrollWidth - pane.clientWidth) / 2, (pane.scrollHeight - pane.clientHeight) / 2);
  }, [lb.open, lb.index, lb.zoom]);

  // Keyboard navigation
  useEffect(() => {
    if (!lb.open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") prevPhoto();
      if (e.key === "ArrowRight") nextPhoto();
      if (e.key === "+" || e.key === "=") changeZoom(0.5);
      if (e.key === "-") changeZoom(-0.5);
      if (e.key === "Tab") {
        const buttons = lbRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled)");
        const first = buttons?.[0];
        const last = buttons?.[buttons.length - 1];
        if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = previousOverflow;
    };
  }, [lb.open, closeLb, prevPhoto, nextPhoto, changeZoom]);

  // Focus trap
  useEffect(() => {
    if (lb.open && lbRef.current) {
      const focusable = lbRef.current.querySelectorAll<HTMLElement>(
        "button, [tabindex]:not([tabindex='-1'])"
      );
      focusable[0]?.focus();
    }
  }, [lb.open]);

  // Touch swipe
  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStart.current = lb.zoom === 1 && e.touches.length === 1 && e.target instanceof Element
      && e.target.closest("[data-photo-viewport]") ? { x: touch.clientX, y: touch.clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
    if (dx < 0) nextPhoto();
    else prevPhoto();
  };

  const currentPhoto = PHOTOS[lb.index];

  return (
    <section id="gallery" className={styles.gallery}>
      <div className={styles.container}>
        <div className={styles.header} data-scroll-reveal>
          <span className={styles.eyebrow}>13 photos</span>
          <h2 className={styles.title} data-scroll-reveal="heading">Every corner of the villa</h2>
        </div>
        <div className={styles.photoGrid} ref={gridRef}>
          {PHOTOS.map((photo, i) => (
            <div key={photo.file} className={styles.photoCell}>
              <button
                ref={(el) => {
                  if (el) triggerRefs.current.set(i, el);
                  else triggerRefs.current.delete(i);
                }}
                className={styles.thumb}
                onClick={() => openLb(i)}
                aria-label={`Open photo: ${photo.caption}`}
              >
                <img
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="(max-width: 1023px) 47vw, (max-width: 1280px) 31vw, 400px"
                  alt={photo.alt}
                  className={styles.thumbImg}
                  width={photo.w}
                  height={photo.h}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lb.open && (
        <div
          ref={lbRef}
          className={`${styles.lightbox} ${styles.galleryLightbox}`}
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          <button
            className={`${styles.lbClose} ${styles.lbBtn}`}
            onClick={closeLb}
            aria-label="Close lightbox"
          >
            ✕
          </button>
          <button
            className={`${styles.lbPrev} ${styles.lbBtn}`}
            onClick={prevPhoto}
            aria-label="Previous photo"
          >
            ←
          </button>
          <div className={styles.galleryViewer}>
            <div ref={zoomViewport} className={styles.zoomViewport} data-photo-viewport
              data-zoomed={lb.zoom > 1}
              style={{ "--photo-ratio": currentPhoto.w / currentPhoto.h, "--photo-zoom": lb.zoom } as CSSProperties}>
              <div className={styles.zoomCanvas}>
                <img key={currentPhoto.file} src={currentPhoto.fullSrc} alt={currentPhoto.alt}
                  className={styles.zoomPhoto} width={currentPhoto.w} height={currentPhoto.h} />
              </div>
            </div>
            <p className={styles.lbCaption}>
              {currentPhoto.caption}{" "}
              <span className={styles.lbCounter}>
                Photo {String(lb.index + 1).padStart(2, "0")} / {PHOTOS.length}
              </span>
            </p>
            <div className={styles.zoomControls} role="group" aria-label="Photo zoom">
              <button type="button" onClick={() => changeZoom(-0.5)} disabled={lb.zoom === 1} aria-label="Zoom out">−</button>
              <output aria-live="polite">{Math.round(lb.zoom * 100)}%</output>
              <button type="button" onClick={() => changeZoom(0.5)} disabled={lb.zoom === 3} aria-label="Zoom in">+</button>
            </div>
          </div>
          <button
            className={`${styles.lbNext} ${styles.lbBtn}`}
            onClick={nextPhoto}
            aria-label="Next photo"
          >
            →
          </button>
        </div>
      )}
    </section>
  );
}
