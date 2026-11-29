import { useEffect, type RefObject } from "react";

export function useFitWordmark(
  textRef: RefObject<HTMLElement | null>,
  containerRef: RefObject<HTMLElement | null>,
  maxDesignWidth?: number
) {
  useEffect(() => {
    const textEl = textRef.current;
    const containerEl = containerRef.current;
    if (!textEl || !containerEl) return;

    const fit = () => {
      textEl.style.fontSize = "";
      const containerWidth = containerEl.clientWidth;
      if (containerWidth <= 0) return;

      let targetWidth = containerWidth;
      if (maxDesignWidth !== undefined) {
        const uStr = getComputedStyle(document.documentElement).getPropertyValue("--u");
        // Compare against container width; CSS max-width caps desktop at 1351u
        const computedMax = parseFloat(getComputedStyle(containerEl).maxWidth);
        if (!Number.isNaN(computedMax) && computedMax > 0) {
          targetWidth = Math.min(containerWidth, computedMax);
        } else if (uStr) {
          void maxDesignWidth;
        }
      }

      const naturalWidth = textEl.getBoundingClientRect().width;
      if (naturalWidth > targetWidth && naturalWidth > 0) {
        const basePx = parseFloat(getComputedStyle(textEl).fontSize);
        if (basePx > 0) {
          textEl.style.fontSize = `${basePx * (targetWidth / naturalWidth)}px`;
        }
      }
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(containerEl);
    if (document.fonts && "ready" in document.fonts) {
      document.fonts.ready.then(fit).catch(() => {});
    }
    return () => ro.disconnect();
  }, [textRef, containerRef, maxDesignWidth]);
}
