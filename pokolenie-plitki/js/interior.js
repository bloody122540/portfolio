
const roomSurfaces = {
  bath: {
    photo: "bath",
    box: "96 0 600 600",
    position: "32% 50%",
    label: "Керамическая плитка в ванной",
    path: "M178 138H710V331Q660 326 445 327L444 292H465V262H460V279H445L444 216Q446 184 458 184Q474 182 475 223H483Q481 175 459 175Q434 176 435 217V264H424V212H416V263H414V276H417L414 327Q215 328 212 339Q211 411 245 470H178Z M426 277H435V327H424Z",
  },

  paint: {
    photo: "scene4",
    box: "0 85 900 900",
    position: "50% 18.8889%",
    label: "Краска на стенах гостиной",
    path: `M0 113 L294 277 330 290 357 276 346 247 416 204 447 226 481 207 469 176 548 133 581 151 618 133 605 101 682 55 721 76 758 69 758 33 864 35 886 82 900 82 V353 Q805 315 706 366 L707 782 606 781 659 753 Q666 747 660 714 Q658 705 546 708 L524 630 Q521 626 480 623 L475 387 335 402 332 556 328 572 315 585 310 605 277 609 268 677 265 709 231 711 230 721 203 724 203 733 267 735 267 771 130 793 115 693 5 696 18 811 0 813 Z M307 607L332 571 332 606Z M493 642L505 641 505 644Z`,
  },
  linen: {
    photo: "bed",
    box: "95 0 600 600",
    position: "31.6667% 50%",
    label: "Льняные обои в спальне",
    path: `M176 0H900V143C733 150 548 152 479 165Q432 170 424 219L406 396 368 414 367 366 344 365 344 357 296 357 298 170Q343 171 368 168Q339 126 297 122L296 119 290 120 290 122Q243 126 215 168L292 171 291 216 280 211 272 213 266 217 257 217 250 198 239 187 228 191 218 188 208 194 204 200 195 203 191 190 204 187 211 176 193 181 191 172 215 152 199 154 188 166 179 151Z M292 220L292 346 229 346Q252 273 208 261L208 252 220 251 227 258 223 242 239 235 246 235 252 250 258 237 252 225 269 218 283 219Z M221 364L225 370 213 369 215 356Z`,
  },
  floor: {
    photo: "hall",
    box: "150 0 600 600",
    position: "center",
    label: "Напольное покрытие в прихожей",
    path: `M132 303L215 303 215 389 272 389 272 404 348 404 350 390 611 390 630 404 662 404 662 390 797 390Q803 438 826 441L900 449V600H0V369L132 327Z`,
  },
};
function hasRoom(p) {
  return !p.photos?.length && !p.local && ["olive", "arc", "stripe", "paint", "paint-satin", "linen", "oak", "vinyl"].includes(p.id);
}
function roomFrame(p) {
  const kind = tileFamily(p)
      ? p.cat === 2
        ? "bath"
        : "floor"
      : p.cat === 3
        ? "floor"
        : p.cat === 5 ? "paint" : p.cat === 4 ? "linen" : p.id,
    s = roomSurfaces[kind];
  const mask =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    s.box +
    '"><path fill="white" fill-rule="evenodd" d="' +
    s.path +
    '"/></svg>';
  return (
    '<span class="roomRender ' +
    kind +
    'Room" role="img" aria-label="' +
    s.label +
    '" data-photo="' +
    s.photo +
    '" style="--crop:' +
    s.position +
    ";--wall-mask:url(data:image/svg+xml;base64," +
    btoa(mask) +
    ')"><span class="surface"><span class="grain"></span><span class="shadeMap"></span><span class="sunMap"></span></span></span>'
  );
}
function roomViewer(p, detail) {
  const sample = tileFamily(p)
    ? '<span class="tileMacro"></span>'
    : '<span class="texture materialSample"></span>';
  const photo = tileFamily(p)
    ? '<img draggable="false" loading="lazy" src="/portfolio/pokolenie-plitki/assets/surface' +
      p.pic +
      '.webp" alt="' +
      esc(productName(p)) +
      '">'
    : '<img draggable="false" loading="lazy" src="/portfolio/pokolenie-plitki/assets/finish-' +
      (p.cat === 5 ? "paint" : p.id) +
      '.webp" alt="' +
      esc(productName(p)) +
      '">';
  const frames = [
    p.cat === 4 && p.id !== "linen" ? '<span class="wallPanel"></span>' : photo,
    p.cat === 5
      ? '<span class="paintSheet">' + sample + "</span>"
      : sample,
    roomFrame(p),
  ];
  const labels = [
    "Материал",
    p.cat === 5 ? "Выкрас" : "Образец",
    "Интерьер",
  ];
  return (
    '<div class="viewer roomViewer ' + (tileFamily(p) ? tileStudioClass(p) + " " : "") +
    (detail ? "large" : "") +
    '"><div class="frames" role="group" tabindex="0" aria-label="Материал и интерьер">' +
    frames
      .map((frame) =>
        detail
          ? '<div class="frame">' + frame + "</div>"
          : '<a class="frame" aria-label="Открыть товар ' + esc(productName(p)) + '" href="#product/' +
            p.id +
            '">' +
            frame +
            "</a>",
      )
      .join("") +
    '</div>' + showroomFlag(p) + '<button class="prev" data-turn="-1" aria-label="Назад">' +
    chevron +
    '</button><button class="next" data-turn="1" aria-label="Вперёд">' +
    chevron +
    '</button><div class="selectors sceneTabs" role="group" aria-label="Вид материала">' +
    labels
      .map(
        (label, i) =>
          '<button data-index="' +
          i +
          '" aria-pressed="' +
          !i +
          '">' +
          label +
          "</button>",
      )
      .join("") +
    "</div></div>"
  );
}
const roomObserver = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        target.style.setProperty(
          "--photo",
          "url(" +
            new URL(
              "/portfolio/pokolenie-plitki/assets/preview-" + target.dataset.photo + ".webp",
              document.baseURI,
            ).href +
            ")",
        );
        roomObserver.unobserve(target);
      }
  },
  { threshold: 0.01 },
);
function observeRooms(node, add) {
  if (node.nodeType !== 1) return;
  for (const el of node.querySelectorAll(".roomRender"))
    add ? roomObserver.observe(el) : roomObserver.unobserve(el);
}
observeRooms(document.body, true);
new MutationObserver((records) => {
  for (const r of records) {
    r.removedNodes.forEach((n) => observeRooms(n, false));
    r.addedNodes.forEach((n) => observeRooms(n, true));
  }
}).observe(document.body, { childList: true, subtree: true });
