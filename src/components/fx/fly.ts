/** Sends a copy of the product photo flying into the cart button. Does nothing for people who prefer less motion. */
export function flyToCart(from?: Element | null) {
  if (!from || typeof window === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const img = from.querySelector<HTMLImageElement>("img[data-fly]") ?? from.querySelector("img");
  const cart = document.getElementById("cart-button");
  if (!img || !cart) return;
  const a = img.getBoundingClientRect(), b = cart.getBoundingClientRect();
  if (!a.width || a.bottom < 0) return;
  const c = img.cloneNode() as HTMLImageElement;
  c.removeAttribute("loading");
  if (img.dataset.fly) c.src = img.dataset.fly; // the pack on its own, without its background
  c.alt = "";
  c.className = "";
  Object.assign(c.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, objectFit: "contain", zIndex: "80", pointerEvents: "none" });
  document.body.appendChild(c);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const s = Math.max(0.06, 26 / a.width);
  c.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${Math.min(dy * 0.6, -60)}px) rotate(14deg) scale(${(1 + s) / 2.2})`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) rotate(32deg) scale(${s})`, opacity: 0.2 },
    ],
    { duration: 750, easing: "cubic-bezier(0.5, 0, 0.3, 1)" }
  ).finished.catch(() => {}).then(() => c.remove());
}
