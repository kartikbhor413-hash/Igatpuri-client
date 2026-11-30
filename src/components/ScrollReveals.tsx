import { useEffect } from "react";

export function ScrollReveals() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove("scroll-reveal-pending");
        target.classList.add("scroll-revealed");
        observer.unobserve(target);
      }
    }, { threshold: 0.12 });

    for (const target of targets) {
      if (target.dataset.scrollReveal === "photo") target.classList.add("scroll-reveal-pending");
      observer.observe(target);
    }
    return () => {
      observer.disconnect();
      for (const target of targets) target.classList.remove("scroll-reveal-pending");
    };
  }, []);

  return null;
}
