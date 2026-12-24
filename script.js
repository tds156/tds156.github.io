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

// Video player: opens a LinkedIn embed or a local file over the page.
// Without JavaScript the links still open the video in a new tab.
(() => {
  const player = document.getElementById("player");
  const box = player.querySelector(".player-box");
  const link = player.querySelector("a");
  const closeBtn = player.querySelector(".lb-close");
  let last = null;

  const close = () => {
    player.hidden = true;
    box.replaceChildren(); // stops playback
    document.body.style.overflow = "";
    if (last) last.focus();
  };

  document.querySelectorAll(".clip").forEach((clip) => clip.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    last = clip;
    const { embed, video } = clip.dataset;
    const el = document.createElement(video ? "video" : "iframe");
    el.src = video || embed;
    if (video) { el.controls = true; el.autoplay = true; el.playsInline = true; }
    else { el.allowFullscreen = true; el.title = clip.querySelector(".cap").firstChild.textContent; }
    box.classList.toggle("wide", Boolean(video));
    box.replaceChildren(el);
    link.href = clip.href;
    link.hidden = Boolean(video);
    player.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }));

  closeBtn.addEventListener("click", close);
  player.addEventListener("click", (e) => { if (e.target === player) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !player.hidden) close(); });
})();
