export function isHorizontalScrollableAncestor(
  target: EventTarget | null,
  boundary: HTMLElement | null,
): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== boundary) {
    if (el.scrollWidth > el.clientWidth + 1) {
      const overflowX = window.getComputedStyle(el).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}
