import { useRef } from "react";
import { BRAND, POOL_PHOTO } from "../config";
import { Words } from "./Words";
import { useFitWordmark } from "../lib/fitText";
import styles from "./Ready.module.css";

interface ReadyProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  poolImgSrc: string;
  onGallery: () => void;
  cardBoxRef: React.RefObject<HTMLDivElement | null>;
  floatWrapRef: React.RefObject<HTMLDivElement | null>;
  imgRef: React.RefObject<HTMLImageElement | null>;
}

export function Ready({ sectionRef, poolImgSrc, onGallery, cardBoxRef, floatWrapRef, imgRef }: ReadyProps) {
  const wordmarkTextRef = useRef<HTMLSpanElement>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);

  useFitWordmark(wordmarkTextRef, wordmarkWrapRef);

  const handleGallery = (e: React.MouseEvent) => {
    e.preventDefault();
    onGallery();
  };

  return (
    <section id="highlights" ref={sectionRef} className={styles.ready} data-layer="ready" aria-label="Villa highlights">

      {/* Background wordmark */}
      <div
        ref={wordmarkWrapRef}
        className={styles.wordmarkWrap}
        data-ready="wordmark"
      >
        <span ref={wordmarkTextRef} className={styles.wordmark}>
          {BRAND}
        </span>
      </div>

      {/* Floating card */}
      <div
        ref={cardBoxRef}
        className={styles.cardBox}
        data-ready="card"
      >
        <div ref={floatWrapRef} className={styles.floatWrap}>
          <img
            ref={imgRef}
            src={poolImgSrc || undefined}
            srcSet={POOL_PHOTO.srcSet}
            sizes="(max-width: 767px) 60vw, 420px"
            width={POOL_PHOTO.w}
            height={POOL_PHOTO.h}
            alt={POOL_PHOTO.alt}
            loading="lazy"
            decoding="async"
            className={styles.poolImg}
            draggable={false}
          />
        </div>
      </div>

      {/* Headlines */}
      <h2 className={styles.headlines} aria-label="Room To Gather, Space To Unwind">
        <span className={styles.gather} data-ready="gather" aria-hidden="true">
          <Words text="Room To Gather" />
        </span>
        <span className={styles.unwind} data-ready="unwind" aria-hidden="true">
          <Words text="Space To Unwind" />
        </span>
      </h2>

      {/* Photos pill */}
      <button
        className={styles.photosPill}
        data-ready="pill"
        onClick={handleGallery}
        aria-label="13 photos — scroll to gallery"
      >
        {/* Plus icon */}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <line x1="8" y1="2" x2="8" y2="14" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
          <line x1="2" y1="8" x2="14" y2="8" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
        </svg>
        <span>13 Photos</span>
      </button>

      {/* Body text */}
      <p className={styles.text} data-ready="text">
        Swim in the indoor pool, share meals at the long dining table, read in the
        library corner and end the day with a sunset view.
      </p>

      {/* Dark button */}
      <button
        className={styles.darkBtn}
        data-ready="darkBtn"
        onClick={handleGallery}
      >
        Browse the gallery
      </button>

      {/* Scroll hint */}
      <p className={styles.scrollHint} data-ready="scrollHint">
        Scroll down for more ↓
      </p>
    </section>
  );
}
