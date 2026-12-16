const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const pointer = document.createElement("span");
pointer.className = "direction";
pointer.hidden = true;
pointer.setAttribute("aria-hidden", "true");
document.body.append(pointer);
let activeDrag = null,
  blocked = false,
  hovered = null,
  lastTime = 0,
  loops = [];
const movingTracks=new Set();
const trackObserver=new IntersectionObserver(entries=>{
  for(const e of entries) {
    if(e.isIntersecting) movingTracks.add(e.target);
    else movingTracks.delete(e.target);
  }
});
function initializeMotion() {
  trackObserver.disconnect();
  movingTracks.clear();
  mountOffers();
  pointer.hidden = true;
  hovered = null;
  loops = Array.from(document.querySelectorAll(".window"), (el) => {
    trackObserver.observe(el);
    const belt = el.querySelector(".belt"),
      group = belt.firstElementChild;
    while (belt.children.length < 4) {
      const clone = group.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("a").forEach((a) => (a.tabIndex = -1));
      belt.append(clone);
    }
    el.scrollLeft = group.offsetWidth;
    return {
      el,
      group,
      sign: el.closest(".logos") ? 0 : 1,
      carry: 0,
      resume: 0,
    };
  });
  document
    .querySelectorAll("nav a:not([data-dept])")
    .forEach((a) =>
      a.href===location.href ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"),
    );
  if (performance.getEntriesByType("navigation")[0]?.type === "reload")
    window.openedStore = true;
  if (!reduceMotion.matches && !window.openedStore && !location.hash) {
    window.openedStore = true;
    if (!$(".hero")) {
      main.animate([{opacity:.94},{opacity:1}],{duration:180});
      return;
    }
    gsap
      .timeline()
      
      .from(
        ".hero .scene.on",
        {
          scale: 1.05,
          duration: 1.3,
          ease: "power2.out",
          clearProps: "transform",
        },
        0,
      )
      .from(
        ".hero .intro>*",
        { opacity: 0, y: 22, duration: 0.65, stagger: 0.13, clearProps: "all" },
        0.13,
      )
      .from(
        ".hero .controls,.hero #pins",
        { opacity: 0, duration: 0.55, clearProps: "opacity" },
        0.55,
      );
  }
}
function tick(time) {
  wrapOffers();
  const dt = Math.min(48, time - lastTime);
  lastTime = time;
  for (const l of loops) {
    if(!movingTracks.has(l.el)) continue;
    const { el, group } = l,
      w = group.offsetWidth;
    if (!w || activeDrag?.el === el) continue;
    if (el.scrollLeft < w * 0.5) el.scrollLeft += w;
    if (el.scrollLeft >= w * 2) el.scrollLeft -= w;
    if (
      l.sign === 0 || reduceMotion.matches ||
      el === hovered ||
      (el.contains(document.activeElement) &&
        document.activeElement.matches(":focus-visible")) ||
      time < l.resume ||
      dialog.open
    )
      continue;
    l.carry += dt * 0.026 * l.sign;
    const step = Math.trunc(l.carry);
    l.carry -= step;
    el.scrollLeft += step;
  }
  requestAnimationFrame(tick);
}
function pauseTrack(el) {
  const l = loops.find((x) => x.el === el);
  if (l) l.resume = performance.now() + 1700;
}
function edge(el, x) {
  if (!el || el.matches(".frames,.logos .window")) return 0;
  if (el.matches(".rail")) {
    const rect = el.getBoundingClientRect(),
      zone = Math.min(rect.width * 0.28, 365);
    return x < rect.left + zone ? -1 : x > rect.right - zone ? 1 : 0;
  }
  const rect = el.getBoundingClientRect(),
    zone = Math.min(rect.width * 0.23, 300);
  if (x < rect.left + zone && el.scrollLeft > 1) return -1;
  if (
    x > rect.right - zone &&
    el.scrollLeft + el.clientWidth < el.scrollWidth - 1
  )
    return 1;
  return 0;
}
function advance(el, sign) {
  if (el.matches(".rail")) return moveOffer(sign);
  const card = el.querySelector(".offer,.review,.belt a");
  el.scrollBy({
    left:
      sign *
      (card.offsetWidth +
        (el.matches(".rail") ? 22 : card.matches(".review") ? 24 : 0)),
    behavior: reduceMotion.matches ? "instant" : "smooth",
  });
  pauseTrack(el);
}
const trackSelector = ".rail,.window,.frames";
document.addEventListener("pointermove", (e) => {
  const el = e.target.closest(trackSelector);
  hovered = e.pointerType === "mouse" ? el : null;
  if (activeDrag && e.buttons && e.pointerType === "mouse") {
    const dx = e.clientX - activeDrag.x;
    if (Math.abs(dx) > 5 || blocked) {
      blocked = true;
      const t = activeDrag.el;
      t.setPointerCapture(e.pointerId);
      t.style.scrollSnapType = "none";
      t.scrollLeft = activeDrag.left - dx;
      pauseTrack(t);
    }
  }
  const dir = edge(hovered, e.clientX);
  showDirection(activeDrag ? 0 : dir, e.clientX, e.clientY);
});
document.addEventListener("pointerdown", (e) => {
  blocked = false;
  pointer.hidden = true;
  const el = e.target.closest(trackSelector);
  if (el) {
    pauseTrack(el);
    activeDrag = { el, x: e.clientX, left: el.scrollLeft, type: e.pointerType };
  }
});
for (const event of ["pointerup", "pointercancel"])
  document.addEventListener(event, (e) => {
    if (!activeDrag) return;
    const { el, x, left, type } = activeDrag;
    activeDrag = null;
    pauseTrack(el);
    if (blocked) {
      if (!el.matches(".frames") || reduceMotion.matches) el.style.scrollSnapType = "";
      if (el.matches(".frames")) {
        const dx = x - e.clientX;
        slideProduct(
          el.parentElement,
          Math.round(left / el.clientWidth) +
            (Math.abs(dx) > 32 ? Math.sign(dx) : 0),
        );
      }
    } else if (type === "mouse" && event === "pointerup") {
      const dir = edge(el, x);
      if (dir) {
        advance(el, dir);
        showDirection(dir, e.clientX, e.clientY);
        blocked = true;
      }
    }
  });
document.addEventListener("dragstart", (e) => {
  if (e.target.closest(trackSelector)) e.preventDefault();
});
document.addEventListener(
  "click",
  (e) => {
    if (blocked && e.detail) {
      e.preventDefault();
      e.stopImmediatePropagation();
      blocked = false;
    }
  },
  true,
);
document.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey) return;
    const el = e.target.closest(".rail,.window");
    if (!el) return;
    if (el.matches(".rail,.logos .window")) {
      if (e.deltaX || e.shiftKey) {
        e.preventDefault();
        if (e.deltaY && !e.shiftKey) {
          const unit = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1;
          window.scrollBy({ top: e.deltaY * unit, behavior: "instant" });
        }
      }
      return;
    }
    pauseTrack(el);
    if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const dx = e.deltaY * (e.deltaMode === 1 ? 20 : 1);
    if (
      dx < 0
        ? el.scrollLeft > 0
        : el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    ) {
      e.preventDefault();
      el.scrollLeft += dx;
    }
  },
  { passive: false },
);
document.addEventListener("keydown", (e) => {
  const el = e.target.closest(".rail,.window");
  if (el && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    advance(el, e.key === "ArrowLeft" ? -1 : 1);
  }
});
window.addEventListener("scroll", () => {
  pointer.hidden = true;
  hovered = null;
});
document.documentElement.addEventListener("pointerleave", () => {
  pointer.hidden = true;
  hovered = null;
});
window.addEventListener("blur", () => {
  activeDrag = null;
  pointer.hidden = true;
  hovered = null;
});
