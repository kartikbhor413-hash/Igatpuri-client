import { useRef, useEffect, forwardRef } from "react";
import { BRAND } from "../config";
import { seg, inOut, lerp } from "../lib/math";
import styles from "./Portal.module.css";

export interface PortalState {
  face: number;   // 0–1 glass frame opacity via flicker
  flash: number;  // 0–1 rim flash
  p: number;      // 0–1 scroll progress
}

// Motion constants
const CAM_AMOUNT = 0.06;
const START_TURN_DEG = -16;
const TURN_END = 0.45;
const GROW_START = 0.5;
const GROW_END = 0.82;
const LIGHT_FADE_START = 0.15;
const LIGHT_FADE_END = 0.4;
const RIM_START = 0.1;
const RIM_END = 0.4;
const FILL_START = 0.35;
const FILL_END = 0.62;

interface PortalProps {
  stateRef: React.RefObject<PortalState>;
  repaintRef: React.RefObject<(() => void) | null>;
}

export type PortalHandle = object;

export const Portal = forwardRef<PortalHandle, PortalProps>(function Portal(
  { stateRef, repaintRef },
  _ref
) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const overRef = useRef<HTMLDivElement>(null);
  const portalFillRef = useRef<HTMLDivElement>(null);
  const portalRimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = mediaRef.current;
    const photo = photoRef.current;
    const light = lightRef.current;
    const over = overRef.current;
    const fill = portalFillRef.current;
    const rim = portalRimRef.current;
    if (!media || !photo || !light || !over || !fill || !rim) return;

    let W = 0;
    let H = 0;
    let isMobile = window.innerWidth < 1024;
    let lastP = -1;
    let lastFace = -1;
    let lastFlash = -1;
    let rafId = 0;

    const measure = () => {
      W = media.clientWidth;
      H = media.clientHeight;
      isMobile = window.innerWidth < 1024;
      lastP = -1;
      repaint();
    };

    const setRect = (el: HTMLElement, cx: number, cy: number, w: number, h: number, k: number, angle: number) => {
      el.style.setProperty("--k", String(k));
      el.style.left = `${Math.round(cx)}px`;
      el.style.top = `${Math.round(cy)}px`;
      el.style.width = `${Math.round(w)}px`;
      el.style.height = `${Math.round(h)}px`;
      el.style.transform = `translate(-50%, -50%) perspective(1200px) rotateY(${angle}deg)`;
    };

    const tick = () => {
      rafId = 0;
      const { face, flash, p } = stateRef.current!;
      if (p === lastP && face === lastFace && flash === lastFlash) return;
      lastP = p;
      lastFace = face;
      lastFlash = flash;

      const h0 = (isMobile ? 0.36 : 0.48) * H;
      const c0x = W / 2;
      const c0y = (isMobile ? 0.5 : 0.44) * H;

      const d = 1 + CAM_AMOUNT * inOut(seg(p, 0, 0.7));
      photo.style.transformOrigin = `${c0x}px ${c0y}px`;
      photo.style.transform = `scale(${d})`;

      const g = Math.pow(seg(p, GROW_START, GROW_END), 3);
      const coverH = Math.max(H, (W * 1024) / 652) * 1.2;
      const h = lerp(h0 * d, coverH, g);
      const w = (h * 652) / 1024;
      const cx = lerp(c0x, W / 2, g);
      const cy = lerp(c0y, H / 2, g);
      const angle = (1 - inOut(seg(p, 0, TURN_END))) * START_TURN_DEG;
      const k = h / 1024;

      setRect(light, cx, cy, w, h, k, angle);
      setRect(over, cx, cy, w, h, k, angle);

      // Opacities
      const lightOp = face * (1 - seg(p, LIGHT_FADE_START, LIGHT_FADE_END));
      light.style.opacity = String(lightOp);

      const rimOp = Math.max(flash, seg(p, RIM_START, RIM_END));
      rim.style.opacity = String(rimOp);

      const fillOp = seg(p, FILL_START, FILL_END);
      fill.style.opacity = String(fillOp);
    };

    const repaint = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };
    repaintRef.current = repaint;
    const ro = new ResizeObserver(measure);
    ro.observe(media);
    measure();
    return () => {
      repaintRef.current = null;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [stateRef, repaintRef]);

  return (
    <>
      {/* Media layer */}
      <div ref={mediaRef} className={styles.media} data-layer="media">
        <div className={styles.photoWrap}>
          <picture>
            <source media="(width <= 767px)" srcSet="/photos/hero-villa-720.webp" />
            <img
              ref={photoRef}
              src="/photos/hero-villa-1093.webp"
              alt="Nature’s Trail Stays villa exterior at twilight"
              width="1093"
              height="1439"
              className={styles.heroPhoto}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className={styles.scrim} aria-hidden="true" />
        </div>

        {/* Glass frame light — inside media so it sits under hero copy */}
        <div ref={lightRef} className={styles.light} aria-hidden="true">
          <div className={styles.lightInner}>
            {/* Monogram — leaf in circle SVG */}
            <div className={styles.monogram}>
              <svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="48" cy="48" r="44" stroke="white" strokeWidth="1.5" opacity="0.7"/>
                {/* Leaf shape */}
                <path
                  d="M48 20 C60 32 70 44 48 72 C26 44 36 32 48 20Z"
                  fill="white"
                  opacity="0.6"
                />
                <path
                  d="M48 20 L48 72"
                  stroke="white"
                  strokeWidth="1"
                  opacity="0.4"
                />
              </svg>
            </div>
            {/* Brand rotated down right side */}
            <div className={styles.brandLabel}>{BRAND.toUpperCase()}</div>
            {/* Bottom labels */}
            <div className={styles.bottomLabels}>
              <div className={styles.bLabel1}>5 BHK VILLA</div>
              <div className={styles.bLabel2}>INDOOR POOL · GARDEN</div>
            </div>
          </div>
        </div>
      </div>

      {/* Over layer */}
      <div ref={overRef} className={styles.over} data-layer="over" aria-hidden="true">
        <div ref={portalFillRef} className={styles.portalFill} />
        <div ref={portalRimRef} className={styles.portalRim} />
      </div>
    </>
  );
});
