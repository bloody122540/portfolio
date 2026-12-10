// Пять одинаковых наборов позволяют незаметно возвращаться в середину ленты.
let promoRail = null,
  cycle = 0,
  glide = null;
function mountOffers() {
  glide?.kill();
  glide = null;
  promoRail = $(".rail");
  if (!promoRail) return;
  const originals = [...promoRail.children];
  for (let i = 0; i < 4; i++)
    for (const card of originals) {
      const copy = card.cloneNode(true);
      copy.tabIndex = -1;
      copy.setAttribute("aria-hidden", "true");
      promoRail.append(copy);
    }
  measureOffers();
}
function measureOffers() {
  if (!promoRail) return;
  const previous = cycle,
    offset = promoRail.scrollLeft;
  cycle =
    promoRail.children[offers.length].offsetLeft -
    promoRail.children[0].offsetLeft;
  promoRail.scrollLeft =
    previous && offset ? (offset * cycle) / previous : cycle * 2;
}
window.addEventListener("resize", measureOffers);
function wrapOffers() {
  if (!promoRail || !cycle) return;
  let x = promoRail.scrollLeft,
    shift = 0;
  if (x < cycle) shift = cycle;
  if (x > cycle * 3) shift = -cycle;
  if (shift) {
    promoRail.scrollLeft += shift;
    if (activeDrag?.el === promoRail) activeDrag.left += shift;
  }
}
function moveOffer(dir) {
  if (!promoRail) return;
  glide?.kill();
  const step = cycle / offers.length;
  const amount =
    Math.round((Math.round(promoRail.scrollLeft / step) + dir) * step) -
    promoRail.scrollLeft;
  if (reduceMotion.matches) {
    promoRail.scrollLeft += amount;
    wrapOffers();
    return;
  }
  glide?.kill();
  const state = { x: 0 };
  let prev = 0;
  glide = gsap.to(state, {
    x: amount,
    duration: 0.68,
    ease: "power2.inOut",
    onUpdate() {
      const x = Math.round(state.x);
      promoRail.scrollLeft += x - prev;
      prev = x;
      wrapOffers();
    },
  });
}
function showDirection(dir, x, y) {
  pointer.hidden = !dir;
  if (!dir) return;
  if (pointer.dataset.dir !== String(dir)) {
    pointer.dataset.dir = dir;
    pointer.innerHTML = (dir < 0 ? "Назад" : "Вперёд") + arrow;
    pointer.classList.toggle("back", dir < 0);
  }
  const left = Math.max(
    8,
    Math.min(innerWidth - pointer.offsetWidth - 8, x - pointer.offsetWidth / 2),
  );
  const top =
    y + pointer.offsetHeight + 26 > innerHeight
      ? y - pointer.offsetHeight - 18
      : y + 18;
  pointer.style.transform =
    "translate3d(" + Math.round(left) + "px," + Math.round(top) + "px,0)";
}

let heroPress = null;
document.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".hero");
  heroPress =
    el && !e.target.closest("button,a") && e.button === 0
      ? { el, x: e.clientX, y: e.clientY }
      : null;
});
document.addEventListener("pointercancel", () => (heroPress = null));
document.addEventListener("pointerup", (e) => {
  if (!heroPress) return;
  const { el, x, y } = heroPress;
  heroPress = null;
  const dx = e.clientX - x,
    dy = e.clientY - y;
  if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy))
    showSlide(dx < 0 ? 1 : -1);
  else if (
    Math.abs(dx) < 9 &&
    Math.abs(dy) < 9 &&
    !e.target.closest("a,button")
  ) {
    const bounds = el.getBoundingClientRect();
    showSlide(x < bounds.left + bounds.width / 2 ? -1 : 1);
  }
});
requestAnimationFrame(tick);
document.addEventListener("mousedown", (e) => {
  const el = e.target.closest(".rail,.window");
  if (el && edge(el, e.clientX)) e.preventDefault();
});

document.addEventListener("pointerdown", e => { if(e.target.closest(".rail")) glide?.kill(); }, true);
