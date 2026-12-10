// Одна линия перемещается между ссылками мышью и при навигации с клавиатуры.
function setupEffects() {
  for (const group of document.querySelectorAll("header nav,.smallNav")) {
    const marker = document.createElement("span");
    marker.className = "navMarker";
    marker.setAttribute("aria-hidden", "true");
    group.append(marker);
    function move(e) {
      const link = e.target.closest("a,button");
      if (!link || link.closest(".socials,.signature,.call")) return;
      const a = link.getBoundingClientRect(),
        g = group.getBoundingClientRect();
      const visible = Number(getComputedStyle(marker).opacity) > 0.05;
      const pos = {
        x: a.left - g.left + group.scrollLeft,
        y: a.bottom - g.top + (group.closest("header") ? -5 : 2),
        width: a.width,
      };
      if (!visible) gsap.set(marker, pos);
      gsap.to(marker, {
        ...pos,
        opacity: 1,
        duration: reduceMotion.matches ? 0 : 0.38,
        ease: "sine.inOut",
        overwrite: true,
      });
    }
    function hide() {
      gsap.to(marker, {
        opacity: 0,
        duration: reduceMotion.matches ? 0 : 0.14,
        overwrite: true,
      });
    }
    group.addEventListener("pointerover", move);
    group.addEventListener("focusin", move);
    group.addEventListener("pointerleave", hide);
    group.addEventListener("focusout", hide);
  }
}

// Ignore small direction changes from touchpads and mobile overscroll.
(() => {
  const bar = document.querySelector("body > header");
  if (!bar) return;
  let anchor = 0;
  let height = bar.offsetHeight;
  const reveal = () => bar.classList.remove("isRetracted");
  const resize = new ResizeObserver(() => { height = bar.offsetHeight; });
  resize.observe(bar);
  function followScroll() {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    bar.classList.toggle("isFloating", y > 12);
    const busy = bar.querySelector("#mega:not([hidden]), #suggest:not([hidden]), input:focus, :focus-visible");
    if (y <= 12 || busy) {
      reveal();
      anchor = y;
    } else if (y < anchor - 5) {
      reveal();
      anchor = y;
    } else if (y > anchor + 9) {
      if (y > height) bar.classList.add("isRetracted");
      anchor = y;
    }
  }
  bar.addEventListener("focusin", reveal);
  window.addEventListener("scroll", followScroll, {passive:true});
  window.addEventListener("pageshow", followScroll);
  window.addEventListener("hashchange", followScroll);
})();
