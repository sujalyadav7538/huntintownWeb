import { useEffect } from "react";

const KEYBOARD_MIN_HEIGHT = 120;

const isTextField = (element: Element | null) =>
  element instanceof HTMLElement &&
  (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName));

/**
 * iOS Safari does not resize the page for the on-screen keyboard; it slides the
 * whole page up instead, which pushes the header underneath the browser bar and
 * sometimes leaves it there after the keyboard closes. While a field is focused
 * we pin the app shell to the visible area, then undo any leftover offset.
 */
export default function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;

    const update = () => {
      const pinchZoomed = viewport.scale > 1.01;
      const keyboardOpen =
        !pinchZoomed &&
        isTextField(document.activeElement) &&
        root.clientHeight - viewport.height > KEYBOARD_MIN_HEIGHT;

      if (keyboardOpen) {
        root.style.setProperty("--viewport-top", `${viewport.offsetTop}px`);
        root.style.setProperty("--viewport-height", `${viewport.height}px`);
        root.dataset.keyboard = "open";
        return;
      }

      if (root.dataset.keyboard) {
        delete root.dataset.keyboard;
        root.style.removeProperty("--viewport-top");
        root.style.removeProperty("--viewport-height");
      }
      if (!pinchZoomed && (window.scrollY || viewport.offsetTop)) window.scrollTo(0, 0);
    };

    // The viewport settles only after the keyboard animation ends.
    const afterBlur = () => window.setTimeout(update, 300);

    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    document.addEventListener("focusout", afterBlur);
    window.addEventListener("orientationchange", afterBlur);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      document.removeEventListener("focusout", afterBlur);
      window.removeEventListener("orientationchange", afterBlur);
    };
  }, []);
}