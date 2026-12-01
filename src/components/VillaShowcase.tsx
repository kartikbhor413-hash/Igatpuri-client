import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./VillaShowcase.module.css";

gsap.registerPlugin(ScrollTrigger);

export function BookingPanel() {
  const section = useRef<HTMLElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = spotlightRef.current;
    const panel = section.current;
    if (!overlay || !panel) return;

    const media = gsap.matchMedia();
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      touch: "(hover: none), (pointer: coarse), (max-width: 767px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;

      const position = { x: 58, y: 46 };
      const paint = () => {
        overlay.style.setProperty("--spot-x", `${position.x.toFixed(2)}%`);
        overlay.style.setProperty("--spot-y", `${position.y.toFixed(2)}%`);
      };
      const moveX = gsap.quickTo(position, "x", { duration: 0.45, ease: "power3.out", onUpdate: paint });
      const moveY = gsap.quickTo(position, "y", { duration: 0.45, ease: "power3.out", onUpdate: paint });
      const drift = gsap.timeline({
        paused: true,
        repeat: -1,
        yoyo: true,
        defaults: { duration: 3.5, ease: "sine.inOut" },
        onUpdate: paint,
      }).to(position, { x: 76, y: 56 }).to(position, { x: 28, y: 62 }).to(position, { x: 47, y: 32 });
      let inView = true;
      const idle = gsap.delayedCall(1.8, () => {
        if (!inView) return;
        moveX.tween.pause();
        moveY.tween.pause();
        drift.invalidate().restart();
      }).pause();

      const follow = (event: PointerEvent) => {
        if (!inView) return;
        const { left, top, width, height } = panel.getBoundingClientRect();
        if (!width || !height) return;
        drift.pause();
        moveX(gsap.utils.clamp(0, 100, (event.clientX - left) / width * 100));
        moveY(gsap.utils.clamp(0, 100, (event.clientY - top) / height * 100));
        if (conditions.touch && event.pointerType !== "mouse") idle.restart(true);
      };

      if (conditions.touch) drift.play();
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) {
          drift.pause();
          idle.pause();
          moveX.tween.pause();
          moveY.tween.pause();
        } else if (conditions.touch) {
          drift.invalidate().restart();
        }
      });
      observer.observe(panel);
      panel.addEventListener("pointerdown", follow, { passive: true });
      panel.addEventListener("pointermove", follow, { passive: true });

      return () => {
        observer.disconnect();
        panel.removeEventListener("pointerdown", follow);
        panel.removeEventListener("pointermove", follow);
        overlay.style.removeProperty("--spot-x");
        overlay.style.removeProperty("--spot-y");
      };
    });
    return () => media.revert();
  }, []);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 600px)", () => {
      if (!photo.current || !section.current) return;
      gsap.fromTo(photo.current, { yPercent: -7 }, {
        yPercent: 0,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} className={styles.booking} aria-labelledby="booking-heading">
      <picture>
        <source media="(width <= 767px)" srcSet="/photos/booking-villa-960.webp" />
        <img ref={photo} className={styles.bookingPhoto} src="/photos/booking-villa-1671.webp" alt="Nature’s Trail Stays villa and garden at twilight" width="1671" height="941" loading="lazy" decoding="async" />
      </picture>
      <div ref={spotlightRef} className={styles.spotlight} aria-hidden="true" />
      <div className={styles.bookingCopy} data-scroll-reveal>
        <h2 id="booking-heading">Make time <em>for each other.</em></h2>
        <p>Bring everyone together for a five-bedroom villa stay in Igatpuri.</p>
        <a href="/reserve/">Reserve<br />your stay <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
