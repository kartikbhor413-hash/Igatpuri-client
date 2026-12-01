import { useEffect, useRef, useState, type TouchEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ROOM_PHOTOS } from "../config";
import styles from "./RoomCarousel.module.css";
import viewer from "./Gallery.module.css";

gsap.registerPlugin(ScrollTrigger);

const lastIndex = ROOM_PHOTOS.length - 1;

export function RoomCarousel() {
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const lastSwipe = useRef(-Infinity);
  const selected = useRef(0);
  const animateToSlide = useRef<((index: number) => void) | null>(null);
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState<number | null>(null);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      compact: "(max-width: 599px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const cards = Array.from(element.querySelectorAll("img"));
      const position = { index: selected.current };
      const compact = conditions.compact;
      const render = () => {
        setActive(Math.round(position.index));
        cards.forEach((card, index) => {
          const offset = index - position.index;
          const depth = Math.abs(offset);
          gsap.set(card, {
            xPercent: gsap.utils.clamp(-100, 100, offset * (compact ? 47 : 68)),
            y: Math.min(depth, 2) * (compact ? 4 : 7),
            rotationY: gsap.utils.clamp(-28, 28, offset * (compact ? 10 : 19)),
            scale: Math.max(0.68, 1 - depth * 0.18),
            opacity: Math.max(0, 1 - depth * 0.55),
            zIndex: Math.round(100 - depth * 20),
          });
        });
      };
      render();
      const moveTo = gsap.quickTo(position, "index", {
        duration: 0.35,
        ease: "power2.out",
        onUpdate: render,
      });
      gsap.from(element, {
        y: compact ? 12 : 24,
        opacity: 0,
        duration: 0.6,
        scrollTrigger: { trigger: element, start: "top 90%", once: true },
      });
      animateToSlide.current = (index) => { moveTo(index); };
      return () => { animateToSlide.current = null; };
    });
    return () => media.revert();
  }, []);

  function step(direction: number) {
    const next = gsap.utils.clamp(0, lastIndex, selected.current + direction);
    selected.current = next;
    if (animateToSlide.current) animateToSlide.current(next);
    else setActive(next);
  }

  function startSwipe(event: TouchEvent) {
    const touch = event.touches[0];
    gesture.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function finishSwipe(event: TouchEvent, move: (direction: number) => void) {
    const start = gesture.current;
    gesture.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const x = touch.clientX - start.x;
    const y = touch.clientY - start.y;
    if (Math.abs(x) < 44 || Math.abs(x) <= Math.abs(y)) return;
    lastSwipe.current = performance.now();
    move(x < 0 ? 1 : -1);
  }

  function changeViewed(direction: number) {
    setViewing((index) => index === null ? null : (index + direction + ROOM_PHOTOS.length) % ROOM_PHOTOS.length);
  }

  const viewerOpen = viewing !== null;
  useEffect(() => {
    if (!viewerOpen) return;
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [viewerOpen]);

  const photo = viewing === null ? null : ROOM_PHOTOS[viewing];

  return (
    <div className={styles.carousel} role="region" aria-label="Room photos">
      <div className={styles.stage} ref={stage} onTouchStart={startSwipe}
        onTouchEnd={(event) => finishSwipe(event, step)} onTouchCancel={() => { gesture.current = null; }}>
        {ROOM_PHOTOS.map((photo, index) => (
          <img
            key={photo.file}
            className={styles.card}
            data-active={index === active}
            aria-hidden={index !== active}
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="(max-width: 599px) 80vw, 450px"
            alt={photo.alt}
            width={photo.w}
            height={photo.h}
            loading="lazy"
            decoding="async"
          />
        ))}
        <button ref={openButton} type="button" className={styles.openPhoto}
          aria-label={`Open photo: ${ROOM_PHOTOS[active].caption}`}
          onClick={(event) => {
            if (event.detail && performance.now() - lastSwipe.current < 350) return;
            setViewing(selected.current);
          }}>
          <span aria-hidden="true">⤢ View full photo</span>
        </button>
      </div>
      <dialog ref={dialog} className={styles.dialog} aria-label="Room photo viewer"
        onClose={() => { setViewing(null); openButton.current?.focus({ preventScroll: true }); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") changeViewed(-1);
          if (event.key === "ArrowRight") changeViewed(1);
        }}>
        {photo && (
          <div className={viewer.lightbox} onTouchStart={startSwipe}
            onTouchEnd={(event) => finishSwipe(event, changeViewed)} onTouchCancel={() => { gesture.current = null; }}>
            <button type="button" autoFocus className={`${viewer.lbClose} ${viewer.lbBtn}`}
              aria-label="Close room photo" onClick={() => dialog.current?.close()}>✕</button>
            <button type="button" className={`${viewer.lbPrev} ${viewer.lbBtn}`}
              aria-label="Previous room photo" onClick={() => changeViewed(-1)}>←</button>
            <div className={viewer.lbImgWrap}>
              <img className={viewer.lbImg} src={photo.fullSrc} alt={photo.alt} />
              <p className={viewer.lbCaption} aria-live="polite">
                {photo.caption} <span>{(viewing ?? 0) + 1} / {ROOM_PHOTOS.length}</span>
              </p>
            </div>
            <button type="button" className={`${viewer.lbNext} ${viewer.lbBtn}`}
              aria-label="Next room photo" onClick={() => changeViewed(1)}>→</button>
          </div>
        )}
      </dialog>
      <div className={styles.controls} role="group" aria-label="Room carousel controls">
        <button type="button" onClick={() => step(-1)} disabled={active === 0} aria-label="Previous room">←</button>
        <p className={styles.caption}>
          <span>{active + 1} / {ROOM_PHOTOS.length}</span>
          {ROOM_PHOTOS[active].caption}
        </p>
        <button type="button" onClick={() => step(1)} disabled={active === lastIndex} aria-label="Next room">→</button>
      </div>
    </div>
  );
}
