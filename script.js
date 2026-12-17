// Lightbox for every image marked .zoom, with keyboard and swipe navigation.
(() => {
  const box = document.getElementById("lightbox");
  const img = box.querySelector("img");
  const cap = box.querySelector("figcaption");
  const items = [...document.querySelectorAll("img.zoom")];
  let i = 0;
  let startX = null;

  const show = (n) => {
    i = (n + items.length) % items.length;
    img.src = items[i].currentSrc || items[i].src;
    img.alt = items[i].alt;
    cap.textContent = items[i].alt;
  };
  const open = (n) => { show(n); box.hidden = false; document.body.style.overflow = "hidden"; };
  const close = () => { box.hidden = true; document.body.style.overflow = ""; };

  items.forEach((el, n) => el.addEventListener("click", () => open(n)));
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(i - 1);
    if (e.key === "ArrowRight") show(i + 1);
  });
  box.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
