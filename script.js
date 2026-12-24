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
    img.src = items[i].dataset.full || items[i].src;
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
  if (!player) return; // not on the case study page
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

// Work wheel: cards sit on a large circle and turn one step at a time.
// Turns by itself, by dragging, or with the buttons; clicking a card opens its section.
(() => {
  const wheel = document.getElementById("wheel");
  if (!wheel) return; // not on the case study page
  const cards = [...wheel.querySelectorAll(".card")];
  const link = wheel.querySelector(".wheel-link");
  const pauseBtn = wheel.querySelector("[data-pause]");
  const count = cards.length;
  const STEP = 15.6;      // degrees between cards
  const TURN = 850;       // ms per step
  const WAIT = 2600;      // ms between steps
  let pos = 0;            // current position, in cards
  let current = -1;
  let raf = 0;
  let onScreen = false;
  let hover = false;
  let drag = null;
  let dragged = false;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const wrap = (n) => ((n % count) + count) % count;

  const render = () => {
    cards.forEach((card, n) => {
      const off = wrap(n - pos + count / 2) - count / 2; // nearest way round, -6..6
      const near = Math.max(0, 1 - Math.abs(off));
      card.style.visibility = Math.abs(off) > 4.6 ? "hidden" : "visible";
      card.style.transform = `rotate(${off * STEP}deg) translateY(${-14 * near}px)`;
      card.style.zIndex = String(10 - Math.round(Math.abs(off)));
    });
    const now = wrap(Math.round(pos));
    if (now !== current) {
      current = now;
      const card = cards[now];
      link.href = card.getAttribute("href");
      link.querySelector(".ptitle").textContent = card.dataset.title;
      link.querySelector(".wheel-sub").textContent = card.dataset.sub;
    }
  };

  const turnTo = (target) => {
    cancelAnimationFrame(raf);
    const from = pos;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / TURN));
      pos = from + (target - from) * (1 - (1 - t) ** 4);
      render();
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  const setPaused = (value) => {
    paused = value;
    wheel.classList.toggle("paused", paused);
    pauseBtn.setAttribute("aria-label", paused ? "Start rotation" : "Pause rotation");
  };

  setInterval(() => {
    if (onScreen && !paused && !hover && !drag && !document.hidden) turnTo(Math.round(pos) + 1);
  }, WAIT);

  wheel.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => turnTo(Math.round(pos) + Number(b.dataset.go))));
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  wheel.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  wheel.addEventListener("pointerleave", () => { hover = false; });

  wheel.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("button, .wheel-link")) return;
    cancelAnimationFrame(raf);
    dragged = false;
    drag = { x: e.clientX, pos, perCard: (parseFloat(getComputedStyle(wheel).getPropertyValue("--r")) * STEP * Math.PI) / 180 };
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) { dragged = true; wheel.classList.add("dragging"); }
    pos = drag.pos - dx / drag.perCard;
    render();
  });
  const release = () => {
    if (!drag) return;
    drag = null;
    wheel.classList.remove("dragging");
    turnTo(Math.round(pos));
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
  wheel.addEventListener("click", (e) => { if (dragged && e.target.closest(".card")) e.preventDefault(); });

  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { threshold: 0.3 }).observe(wheel);
  wheel.hidden = false;
  setPaused(paused);
  render();
})();

// Once the cover has loaded, fetch the remaining pictures in page order,
// so sections are already filled when the visitor scrolls to them.
addEventListener("load", () => {
  if (navigator.connection && navigator.connection.saveData) return;
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
});
