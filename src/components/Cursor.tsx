import { useEffect, useRef } from "react";
import styles from "./Cursor.module.css";

const FOLLOW_RATE = 0.3;
const FRAME_MS = 16.67;

export function Cursor() {
  const discRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const disc = discRef.current;
    if (!disc) return;

    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
    document.documentElement.dataset.customCursor = "true";

    let active = false;
    let tx = -100;
    let ty = -100;
    let x = -100;
    let y = -100;
    let last = performance.now();
    let rafId = 0;

    const show = () => {
      if (!active) {
        active = true;
        disc.style.opacity = "1";
      }
    };

    const hide = () => {
      if (active) {
        active = false;
        disc.style.opacity = "0";
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = e.clientX;
      ty = e.clientY;
      disc.dataset.interactive = String(e.target instanceof Element && Boolean(
        e.target.closest("a[href], button:not(:disabled), input, textarea, select"),
      ));
      if (!active) {
        x = tx;
        y = ty;
        disc.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        show();
      }
      if (!rafId && (x !== tx || y !== ty)) {
        last = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        hide();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(100, Math.max(0, now - last));
      last = now;
      const k = 1 - Math.pow(1 - FOLLOW_RATE, dt / FRAME_MS);
      x += (tx - x) * k;
      y += (ty - y) * k;
      if (Math.hypot(tx - x, ty - y) < 0.2) {
        x = tx;
        y = ty;
      }
      disc.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      rafId = x !== tx || y !== ty ? window.requestAnimationFrame(tick) : 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseout", onLeave);
    window.addEventListener("blur", hide);

    return () => {
      delete document.documentElement.dataset.customCursor;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseout", onLeave);
      window.removeEventListener("blur", hide);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={discRef} className={styles.cursor} aria-hidden="true" />;
}
