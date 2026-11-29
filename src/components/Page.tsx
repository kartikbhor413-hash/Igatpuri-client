import {
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HERO_PHOTO_SRC, POOL_PHOTO } from "../config";
import { loadImagesAndFonts } from "../lib/loadImages";
import { seg } from "../lib/math";
import { Nav, navLinks, type NavTheme, type NavActive } from "./Nav";
import { Portal, type PortalState } from "./Portal";
import { Preloader } from "./Preloader";
import { HeroCopy } from "./HeroCopy";
import { Ready } from "./Ready";
import styles from "./Page.module.css";

gsap.registerPlugin(ScrollTrigger);

// Motion constants (also readable from Portal.tsx for tuning)
const DESKTOP_SCROLL_LENGTH = 1.5;
const TOUCH_SCROLL_LENGTH = 0.9;
const REVEAL_START = 0.8;
const REVEAL_DURATION = 0.9;
const REVEAL_END = REVEAL_START + REVEAL_DURATION;
const READY_SHOW_P = 0.8;
const READY_HIDE_P = 0.74;
const NAV_DARK_P = 0.76;
const HERO_RISE_START = 0.2;
const HERO_RISE_END = 0.8;
const HERO_RISE_AMOUNT = 120; // design px

function lockScroll() {
  document.documentElement.dataset.locked = "true";
}
function unlockScroll() {
  delete document.documentElement.dataset.locked;
}

export function Page() {
  const [heroSrc, setHeroSrc] = useState("");
  const [poolSrc, setPoolSrc] = useState("");
  const [navTheme, setNavTheme] = useState<NavTheme>("light");
  const [navActive, setNavActive] = useState<NavActive>("overview");
  const prefersReduced = useRef(
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  // Mutable state shared with Portal every rAF
  const portalState = useRef<PortalState>({ face: 0, flash: 0, p: 0 });

  // Refs into DOM for animation targets
  const counterRef = useRef<HTMLSpanElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const readySectionRef = useRef<HTMLElement>(null);

  // Ready sub-refs (passed through prop drilling)
  const cardBoxRef = useRef<HTMLDivElement>(null);
  const floatWrapRef = useRef<HTMLDivElement>(null);
  const poolImgRef = useRef<HTMLImageElement>(null);

  // Paused ready timeline ref
  const readyTlRef = useRef<gsap.core.Timeline | null>(null);
  const readyShown = useRef(false);
  const pinTrigger = useRef<ScrollTrigger | null>(null);
  const [chapter, setChapter] = useState<NavActive | null>(null);

  const navigate = useCallback((id: NavActive) => {
    const trigger = pinTrigger.current;
    const section = document.getElementById(id);
    const reduced = prefersReduced.current;
    const brand = document.querySelector("[data-intro='nav'] a");
    const headerBottom = brand?.getBoundingClientRect().bottom ?? 0;
    let top = 0;

    if (id === "highlights" && trigger) {
      top = trigger.start + (trigger.end - trigger.start) * (reduced ? 0.7 : 0.9);
    } else if (id !== "overview" && section) {
      top = section.getBoundingClientRect().top + window.scrollY - headerBottom - 24;
    }

    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "instant" : "smooth" });
  }, []);

  const handleGallery = useCallback(() => navigate("gallery"), [navigate]);

  // Build the paused M4 ready timeline
  const buildReadyTimeline = useCallback(() => {
    if (!readySectionRef.current) return;
    const section = readySectionRef.current;
    const words = (el: Element | null) =>
      el ? Array.from(el.querySelectorAll("[data-word]")) : [];

    const gatherEl = section.querySelector("[data-ready='gather']");
    const unwindEl = section.querySelector("[data-ready='unwind']");
    const wordmarkWrapper = section.querySelector("[data-ready='wordmark']");
    const pillEl = section.querySelector("[data-ready='pill']");
    const textEl = section.querySelector("[data-ready='text']");
    const darkBtnEl = section.querySelector("[data-ready='darkBtn']");
    const scrollHintEl = section.querySelector("[data-ready='scrollHint']");

    const tl = gsap.timeline({ paused: true });

    // Card box fades in
    if (cardBoxRef.current) {
      tl.to(cardBoxRef.current, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0);
    }

    // Float wrapper turns in
    if (floatWrapRef.current) {
      gsap.set(floatWrapRef.current, {
        rotationY: -70,
        rotation: 18,
        scale: 0.75,
        filter: "blur(16px) brightness(1.6)",
      });
      tl.to(
        floatWrapRef.current,
        {
          rotationY: 0,
          rotation: 0,
          scale: 1,
          filter: "blur(0px) brightness(1)",
          duration: 1.4,
          ease: "power3.out",
          clearProps: "filter",
        },
        0
      );
    }

    // "Room To Gather" words
    const gatherWords = words(gatherEl);
    if (gatherEl && gatherWords.length) {
      gsap.set(gatherEl, { opacity: 1 });
      gsap.set(gatherWords, { opacity: 0, filter: "blur(12px)", yPercent: 25 });
      tl.to(
        gatherWords,
        {
          opacity: 1,
          filter: "blur(0px)",
          yPercent: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.09,
          clearProps: "filter,transform",
        },
        0.15
      );
    }

    // "Space To Unwind" words
    const unwindWords = words(unwindEl);
    if (unwindEl && unwindWords.length) {
      gsap.set(unwindEl, { opacity: 1 });
      gsap.set(unwindWords, { opacity: 0, filter: "blur(12px)", yPercent: 25 });
      tl.to(
        unwindWords,
        {
          opacity: 1,
          filter: "blur(0px)",
          yPercent: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.09,
          clearProps: "filter,transform",
        },
        0.3
      );
    }

    // Wordmark wrapper
    if (wordmarkWrapper) {
      tl.to(wordmarkWrapper, { opacity: 1, duration: 1, ease: "power1.out" }, 0.4);
    }

    // Other elements
    const blurInTargets: [Element | null, number][] = [
      [pillEl, 0.55],
      [textEl, 0.65],
      [darkBtnEl, 0.75],
      [scrollHintEl, 0.9],
    ];
    for (const [el, t] of blurInTargets) {
      if (el) {
        gsap.set(el, { opacity: 0, filter: "blur(10px)" });
        tl.to(
          el,
          {
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.6,
            ease: "power2.out",
            clearProps: "filter",
          },
          t
        );
      }
    }

    // Floating animation on pool image (runs continuously)
    if (poolImgRef.current) {
      gsap.to(poolImgRef.current, {
        yPercent: -0.75,
        rotation: 0.75,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      // Tilt on pointer
      const tiltY = gsap.quickTo(poolImgRef.current, "rotationY", {
        duration: 0.8,
        ease: "power2.out",
      });
      const tiltX = gsap.quickTo(poolImgRef.current, "rotationX", {
        duration: 0.8,
        ease: "power2.out",
      });
      gsap.set(poolImgRef.current, { transformPerspective: 1200 });

      const onPointerMove = (e: MouseEvent) => {
        tiltY((e.clientX / window.innerWidth - 0.5) * 2 * 8);
        tiltX(-(e.clientY / window.innerHeight - 0.5) * 2 * 6);
      };
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
      }
      // Store cleanup ref on the timeline itself
      (tl as unknown as Record<string, unknown>)._cleanup = () =>
        window.removeEventListener("pointermove", onPointerMove);
    }

    return tl;
  }, []);

  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    lockScroll();

    const isReduced = prefersReduced.current;
    const ctrl = new AbortController();
    const ctx = gsap.context(() => {});

    let rafCounter = 0;
    let rafPaint = 0;
    let loadCleanup: (() => void) | null = null;

    const run = async () => {
      // --- Load images + fonts ---
      const counterTarget = { val: 0 };

      const quickToCounter = !isReduced && counterRef.current
        ? ctx.add(() => gsap.quickTo(counterTarget, "val", { duration: 0.4, ease: "power1.out" }))
        : null;

      const updateCounter = () => {
        if (!counterRef.current || isReduced) return;
        const v = Math.min(100, Math.round(counterTarget.val * 100));
        const digits = v < 10 ? `0${v}` : `${v}`;
        counterRef.current.textContent = `${digits}%`;
      };

      // Poll the counter target
      if (quickToCounter) {
        const pollCounter = () => {
          if (ctrl.signal.aborted) return;
          updateCounter();
          rafCounter = window.requestAnimationFrame(pollCounter);
        };
        rafCounter = window.requestAnimationFrame(pollCounter);
      }

      const result = await loadImagesAndFonts(
        [HERO_PHOTO_SRC, POOL_PHOTO.src],
        (p) => {
          if (quickToCounter) quickToCounter(p * 0.9);
        },
        ctrl.signal
      );

      if (ctrl.signal.aborted) {
        result.cleanup();
        return;
      }
      loadCleanup = result.cleanup;
      window.cancelAnimationFrame(rafCounter);

      // Set resolved srcs
      const heroPhotoSrc = result.urls[HERO_PHOTO_SRC] || HERO_PHOTO_SRC;
      setHeroSrc(heroPhotoSrc);
      setPoolSrc(result.urls[POOL_PHOTO.src] || POOL_PHOTO.src);

      // Give React one frame to paint the images
      await new Promise<void>((resolve) => { rafPaint = window.requestAnimationFrame(() => resolve()); });
      if (ctrl.signal.aborted) return;

      // --- Collect DOM targets ---
      const mediaEl = mainRef.current?.querySelector("[data-layer='media']") as HTMLElement | null;
      const overEl = mainRef.current?.querySelector("[data-layer='over']") as HTMLElement | null;
      const heroCopyEl = mainRef.current?.querySelector("[data-layer='heroCopy']") as HTMLElement | null;
      const badgeEl = mainRef.current?.querySelector("[data-intro='badge']") as HTMLElement | null;
      const headlineEl = mainRef.current?.querySelector("h1") as HTMLElement | null;
      const wordEls = headlineEl ? Array.from(headlineEl.querySelectorAll("[data-word]")) : [];
      const buttonsEl = mainRef.current?.querySelector("[data-intro='buttons']") as HTMLElement | null;
      const leadEl = mainRef.current?.querySelector("[data-intro='lead']") as HTMLElement | null;
      const navEl = document.querySelector("[data-intro='nav']") as HTMLElement | null;
      const preloaderEl = mainRef.current?.querySelector("[data-intro='preloader']") as HTMLElement | null;
      const counterEl = counterRef.current;
      const readyEl = readySectionRef.current;

      quickToCounter?.tween.kill();
      ctx.add(() => {
        if (isReduced) {
          // Reduced motion: everything fades in together at 0.4s
          if (mediaEl) gsap.set(mediaEl, { scale: 1, opacity: 0 });
          if (overEl) gsap.set(overEl, { scale: 1 });
          const targets = [mediaEl, navEl, badgeEl, headlineEl, buttonsEl, leadEl].filter(Boolean);
          gsap.to(targets, { opacity: 1, duration: 0.4, ease: "power1.out" });
          portalState.current.face = 1;
          setupScrollTrigger(isReduced, heroCopyEl, readyEl);
          unlockScroll();
          ScrollTrigger.refresh();
          return;
        }

        // --- M1 Intro timeline ---
        const tl = gsap.timeline({ onComplete: () => {
          unlockScroll();
          ScrollTrigger.refresh();
        }});

        // Set initial states
        if (mediaEl) gsap.set(mediaEl, { scale: 0 });
        if (overEl) gsap.set(overEl, { scale: 0 });
        if (badgeEl) gsap.set(badgeEl, { opacity: 0 });
        if (headlineEl) gsap.set(headlineEl, { opacity: 0 });
        if (wordEls.length) gsap.set(wordEls, { opacity: 0, filter: "blur(12px)", yPercent: 25 });
        if (buttonsEl) gsap.set(buttonsEl, { opacity: 0 });
        if (leadEl) gsap.set(leadEl, { opacity: 0 });
        if (navEl) gsap.set(navEl, { opacity: 0 });

        // 0 ÃƒÂ¢Ã¢â‚¬Â Ã¢â‚¬â„¢ 0.5: counter to 100
        if (counterEl) {
          tl.to(counterTarget, {
            val: 1,
            duration: 0.5,
            ease: "power1.out",
            onUpdate: () => {
              const v = Math.min(100, Math.round(counterTarget.val * 100));
              const digits = v < 10 ? `0${v}` : `${v}`;
              counterEl.textContent = `${digits}%`;
            },
          }, 0);
        }

        // 0.5: counter fade out
        if (counterEl) {
          tl.to(counterEl, { opacity: 0, duration: 0.15, ease: "power1.in" }, 0.5);
        }

        if (mediaEl) tl.set(mediaEl, { scale: 1 }, REVEAL_START);
        if (preloaderEl) {
          tl.to(preloaderEl, {
            autoAlpha: 0,
            duration: REVEAL_DURATION,
            ease: "power2.inOut",
          }, REVEAL_START);
        }
        if (overEl) tl.set(overEl, { scale: 1 }, REVEAL_END);

        // Light the portal once the hero photo is visible.
        tl.to(
          portalState.current,
          {
            keyframes: { face: [0, 0.8, 0.15, 1, 0.55, 1] },
            duration: 0.45,
            ease: "none",
          },
          REVEAL_END
        );
        tl.to(
          portalState.current,
          {
            keyframes: { flash: [0, 1, 0] },
            duration: 0.7,
            ease: "power1.out",
          },
          REVEAL_END
        );

        // Reveal the hero copy after the photo is assembled.
        if (badgeEl) {
          gsap.set(badgeEl, { filter: "blur(10px)" });
          tl.to(
            badgeEl,
            { opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power2.out", clearProps: "filter" },
            REVEAL_END + 0.05
          );
        }

        if (navEl) {
          gsap.set(navEl, { filter: "blur(8px)" });
          tl.to(
            navEl,
            { opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power2.out", clearProps: "filter" },
            REVEAL_END + 0.08
          );
        }

        if (headlineEl) gsap.set(headlineEl, { opacity: 1 });
        if (wordEls.length) {
          tl.to(
            wordEls,
            {
              opacity: 1,
              filter: "blur(0px)",
              yPercent: 0,
              duration: 0.7,
              ease: "power2.out",
              stagger: 0.09,
              clearProps: "filter,transform",
            },
            REVEAL_END + 0.12
          );
        }

        if (buttonsEl) {
          gsap.set(buttonsEl, { filter: "blur(10px)" });
          tl.to(
            buttonsEl,
            { opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power2.out", clearProps: "filter" },
            REVEAL_END + 0.32
          );
        }
        if (leadEl) {
          gsap.set(leadEl, { filter: "blur(10px)" });
          tl.to(
            leadEl,
            { opacity: 1, filter: "blur(0px)", duration: 0.6, ease: "power2.out", clearProps: "filter" },
            REVEAL_END + 0.48
          );
        }

        // --- M3 Scroll trigger ---
        setupScrollTrigger(isReduced, heroCopyEl, readyEl);
      });
    };

    const setupScrollTrigger = (
      reduced: boolean,
      heroCopyEl: HTMLElement | null,
      readyEl: HTMLElement | null
    ) => {
      if (!mainRef.current) return;

      ScrollTrigger.config({ ignoreMobileResize: true });

      if (!reduced) readyTlRef.current = buildReadyTimeline() ?? null;
      const revealReduced = reduced && readyEl
        ? gsap.to(readyEl.querySelectorAll("[data-ready]"), {
            opacity: 1, duration: 0.4, ease: "power1.out", paused: true,
          })
        : null;

      pinTrigger.current = ScrollTrigger.create({
        trigger: mainRef.current,
        start: "top top",
        end: () => {
          const touch = window.matchMedia("(pointer: coarse)").matches;
          const height = mainRef.current?.clientHeight ?? window.innerHeight;
          return `+=${height * (touch ? TOUCH_SCROLL_LENGTH : DESKTOP_SCROLL_LENGTH)}`;
        },
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          portalState.current.p = reduced ? 0 : p;
          const shouldBeDark = p >= (reduced ? 0.6 : NAV_DARK_P);
          setNavTheme(shouldBeDark ? "dark" : "light");
          setNavActive(shouldBeDark ? "highlights" : "overview");

          if (reduced) {
            // Reduced: cross-fade second screen
            if (readyEl) {
              const alpha = seg(p, 0.3, 0.6);
              readyEl.style.opacity = String(alpha);
              readyEl.style.visibility = alpha > 0 ? "visible" : "hidden";
            }
            if (p >= 0.6) revealReduced?.play();
            if (p < 0.3) revealReduced?.reverse();
            return;
          }

          // Hero copy rise
          if (heroCopyEl) {
            const rise = seg(p, HERO_RISE_START, HERO_RISE_END);
            heroCopyEl.style.transform = `translateY(calc(${-HERO_RISE_AMOUNT * rise} * var(--u)))`;
          }

          // Second screen fade
          if (readyEl) {
            const alpha = seg(p, 0.79, 0.81);
            readyEl.style.opacity = String(alpha);
            readyEl.style.visibility = alpha > 0 ? "visible" : "hidden";
          }

          const rtl = readyTlRef.current;
          if (rtl) {
            if (p >= READY_SHOW_P) {
              if (!readyShown.current) {
                readyShown.current = true;
                rtl.timeScale(1).play();
              }
            } else if (p < READY_HIDE_P && readyShown.current) {
              readyShown.current = false;
              rtl.reverse();
              rtl.timeScale(2);
            }
          }
        },
      });

    };

    run().catch(console.error);

    return () => {
      ctrl.abort();
      window.cancelAnimationFrame(rafCounter);
      window.cancelAnimationFrame(rafPaint);
      const timeline = readyTlRef.current as (gsap.core.Timeline & { _cleanup?: () => void }) | null;
      timeline?._cleanup?.();
      ctx.revert();
      pinTrigger.current = null;
      readyTlRef.current = null;
      readyShown.current = false;
      portalState.current = { face: 0, flash: 0, p: 0 };
      history.scrollRestoration = previousRestoration;
      loadCleanup?.();
      unlockScroll();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sections = navLinks.slice(2).map(({ id }) => ({ id, element: document.getElementById(id) }));
    let frame = 0;

    function updateChapter() {
      frame = 0;
      const readingLine = window.innerHeight * 0.35;
      let current: NavActive | null = null;
      for (const { id, element } of sections) {
        if (element && element.getBoundingClientRect().top <= readingLine) current = id;
      }
      setChapter(current);
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateChapter);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    ScrollTrigger.addEventListener("refresh", scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      ScrollTrigger.removeEventListener("refresh", scheduleUpdate);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <Nav theme={chapter ? "dark" : navTheme} active={chapter ?? navActive} onNavigate={navigate} />
      {/* Pin wrapper */}
      <div>
        <main id="overview" ref={mainRef} className={styles.main}>
          {/* Preloader layer (auto z) */}
          <Preloader counterRef={counterRef} />

          {/* Media + Over layers via Portal */}
          <Portal stateRef={portalState} heroImgSrc={heroSrc} />

          {/* Hero copy layer z-2 */}
          <div data-layer="heroCopy" ref={heroCopyRef} className={styles.heroLayer}>
            <HeroCopy onGallery={handleGallery} />
          </div>

          {/* Ready layer z-4 */}
          <Ready
            sectionRef={readySectionRef}
            poolImgSrc={poolSrc}
            onGallery={handleGallery}
            cardBoxRef={cardBoxRef}
            floatWrapRef={floatWrapRef}
            imgRef={poolImgRef}
          />
        </main>
      </div>
    </>
  );
}
