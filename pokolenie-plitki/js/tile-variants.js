// Объединяем только совместимые позиции из каталога. Каждый образец ведёт к своему артикулу.
function tileFamily(p) {
  if (p.xrGroup) return "X-ROCK";
  if (p.local) return "";
  if (p.brand === "Equipe" && p.name.startsWith("Artisan ")) return "Artisan";
  if (p.brand === "Florim")
    return (
      ["Ardoise", "I Classici"].find((n) => p.name.startsWith(n + " ")) || ""
    );
  return "";
}
function compatibleTiles(p) {
  const family = tileFamily(p);
  if (!family) return [];
  return products.filter(
    (v) =>
      tileFamily(v) === family &&
      p.xrGroup === v.xrGroup && p.cat === v.cat &&
      p.attrs.Формат === v.attrs.Формат &&
      p.attrs.Поверхность === v.attrs.Поверхность,
  );
}
function tileFinish(p, detail) {
  const group = compatibleTiles(p),
    family = tileFamily(p),
    label = family === "I Classici" ? "Рисунок" : "Оттенок";
  const name = (v) => v.xrTone || v.name.slice(family.length + 1);
  const buttons = group
    .map(
      (v) =>
        '<button data-variant="' +
        esc(v.id) +
        '" aria-label="' +
        esc(name(v) + " · " + v.color) +
        '" title="' +
        esc(name(v) + " · " + v.attrs.Артикул) +
        '" aria-pressed="' +
        (v.id === p.id) +
        '" style="--chip:url(../' + (v.xrGroup ? 'assets/'+v.pic.replace('xrock/','xrock/thumb/')+'.webp' : 'assets/chip'+v.pic+'.webp') + ')"></button>',
    )
    .join("");
  const picker =
    group.length > 1
      ? '<div class="tonePicker"><div aria-live="polite">' +
        label +
        " <strong>" +
        esc(name(p)) +
        '</strong></div><div class="toneRow" role="group" aria-label="' +
        label +
        '">' +
        buttons +
        "</div></div>"
      : "";
  if(p.xrGroup) return `<div class="finishPreview tilePreview" data-tile="${p.id}">${productViewer(p,detail)}${picker}<small>Арт. ${esc(p.attrs.Артикул)} · ${esc(p.attrs.Формат)}</small></div>`;
  const format = p.attrs.Формат.split(" × ").map(parseFloat);
  const size = Math.max(16, Math.min(65, format[1] * 0.37));
  // Базовый цвет глазури. Швы и блики берём с фотографии ванной.
  const glaze = [
    "abc3c4",
    "d19d94",
    "426554",
    "a39e97",
    "455871",
    "883535",
    "dfcfb6",
    "98652d",
    "3f3933",
    "f0ebe4",
  ][Number(p.pic) - 8];
  const style =
    "--glaze:#" +
    (glaze || "ffffff") +
    ";" +
    "--tile:url(../assets/surface" +
    p.pic +
    ".webp);--slab:" +
    size +
    "% " +
    (size * format[0]) / format[1] +
    "%";
  return (
    '<div class="finishPreview tilePreview" data-tile="' +
    esc(p.id) +
    '" style="' +
    style +
    '">' +
    roomViewer(p, detail) +
    picker +
    "<small>Арт. " +
    esc(p.attrs.Артикул) +
    " · " +
    esc(p.attrs.Формат) +
    "</small>" +
    (detail
      ? '<p class="tileNote">Раскладка и оттенок в интерьере показаны для примера.</p>'
      : "") +
    "</div>"
  );
}
function moreTilePhotos(p) {
  if (p.xrGroup || !tileFamily(p)) return "";
  const shots = slidesFor(p).slice(1);
  return shots.length
    ? '<details class="otherScenes"><summary>Другие примеры интерьеров</summary><div>' +
        shots
          .map(
            (s) =>
              '<img loading="lazy" src="' +
              s.src +
              '" alt="Пример сочетания материалов">',
          )
          .join("") +
        "</div></details>"
    : "";
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-variant]");
  if (!button) return;
  const p = item(button.dataset.variant),
    wrap = button.closest(".tilePreview"),
    previous = item(wrap.dataset.tile);
  if (!p || !compatibleTiles(previous).includes(p)) return;
  if (wrap.closest(".quickView")) return openQuickView(p, true);
  const tile = wrap.closest(".productTile"),
    oldTop = button.getBoundingClientRect().top;
  const oldTrack = wrap.querySelector(".frames");
  const oldFrame = oldTrack.children[Math.round(oldTrack.scrollLeft / oldTrack.clientWidth)];
  const cover = !reduceMotion.matches && oldFrame ? oldFrame.cloneNode(true) : null;
  let next;
  if (tile) {
    const t = document.createElement("template");
    t.innerHTML = card(p);
    next = t.content.firstElementChild;
    tile.replaceWith(next);
    const modalForm = next.closest("#content")?.querySelector("[data-form]");
    if (modalForm) modalForm.dataset.form = p.id;
  } else {
    const url = new URL(location.href);
    url.hash = "product/" + p.id;
    history.replaceState(null, "", url.href);
    main.innerHTML = product(p);
    applySEO("product", p.id, "");
    next = main.querySelector(".detail");
  }
  const track = next.querySelector(".frames"),
    active = next.querySelector("[data-variant][aria-pressed=true]");
  track.scrollTo({ left: track.clientWidth * 2, behavior: "instant" });
  if (cover) {
    // Keep the previous finish visible until the replacement photograph is ready.
    const overlay = document.createElement("div");
    overlay.className = "finishFade";
    overlay.inert = true;
    overlay.setAttribute("aria-hidden","true");
    overlay.style.cssText = wrap.style.cssText;
    overlay.append(cover);
    track.parentElement.append(overlay);
    const image = track.children[2]?.querySelector("img");
    const fade = () => {
      if (!overlay.isConnected) return;
      const animation = overlay.animate([{opacity:1},{opacity:0}], {
        duration:480,easing:"cubic-bezier(.32,0,.18,1)",fill:"both"
      });
      animation.onfinish = animation.oncancel = () => overlay.remove();
    };
    if (image) {
      image.loading = "eager";
      Promise.race([image.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,750))]).then(fade);
    } else fade();
  }
  active?.focus({ preventScroll: true });
  if (!active) return;
  const delta = active.getBoundingClientRect().top - oldTop;
  if (Math.abs(delta) > 1 && !next.closest("dialog"))
    window.scrollBy({ top: delta, behavior: "instant" });
});
