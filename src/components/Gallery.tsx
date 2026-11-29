import { useState, useEffect, useRef, useCallback } from "react";
import { PHOTOS } from "../config";
import styles from "./Gallery.module.css";

interface LightboxState {
  open: boolean;
  index: number;
}

export function Gallery() {
  const [lb, setLb] = useState<LightboxState>({ open: false, index: 0 });
  const lbRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const openLb = useCallback((index: number) => {
    setLb({ open: true, index });
    document.body.style.overflow = "hidden";
  }, []);

  const closeLb = useCallback(() => {
    const idx = lb.index;
    setLb((s) => ({ ...s, open: false }));
    document.body.style.overflow = "";
    // Return focus to thumbnail
    setTimeout(() => {
      triggerRefs.current.get(idx)?.focus();
    }, 0);
  }, [lb.index]);

  const prevPhoto = useCallback(() => {
    setLb((s) => ({ ...s, index: (s.index - 1 + PHOTOS.length) % PHOTOS.length }));
  }, []);

  const nextPhoto = useCallback(() => {
    setLb((s) => ({ ...s, index: (s.index + 1) % PHOTOS.length }));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!lb.open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") prevPhoto();
      if (e.key === "ArrowRight") nextPhoto();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lb.open, closeLb, prevPhoto, nextPhoto]);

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
    touchStart.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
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
        <div className={styles.header}>
          <span className={styles.eyebrow}>13 photos</span>
          <h2 className={styles.title}>Every corner</h2>
        </div>
        <div className={styles.masonry}>
          {PHOTOS.map((photo, i) => (
            <button
              key={photo.file}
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
                alt={photo.caption}
                className={styles.thumbImg}
                width={photo.w}
                height={photo.h}
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lb.open && (
        <div
          ref={lbRef}
          className={styles.lightbox}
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
          <div className={styles.lbImgWrap}>
            <img
              src={currentPhoto.src}
              alt={currentPhoto.caption}
              className={styles.lbImg}
            />
            <p className={styles.lbCaption}>
              {currentPhoto.caption}{" "}
              <span className={styles.lbCounter}>
                Photo {String(lb.index + 1).padStart(2, "0")} / {PHOTOS.length}
              </span>
            </p>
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
