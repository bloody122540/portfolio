function setupSort(select) {
  const box = document.createElement("details");
  box.className = "sortBox";
  box.innerHTML =
    '<summary id="sortText" aria-label="Сортировка"></summary><div></div>';
  select.before(box);
  select.hidden = true;
  select.style.display = "none";
  for (const opt of select.options) {
    const btn = document.createElement("button");
    btn.textContent = opt.textContent;
    btn.onclick = () => {
      select.value = opt.value;
      select.dispatchEvent(new Event("change"));
      box.open = false;
      box.firstChild.focus();
    };
    box.lastChild.append(btn);
  }
  box.onkeydown = (e) => {
    if (e.key === "Escape") {
      box.open = false;
      box.firstChild.focus();
    }
  };
  box.onfocusout = (e) => {
    if (!box.contains(e.relatedTarget)) box.open = false;
  };
}
document.addEventListener("click", (e) => {
  const box = $(".sortBox[open]");
  if (box && !box.contains(e.target)) box.open = false;
});
const deskSelect = (() => {
  const menu = document.createElement("div");
  menu.id = "deskOptions";
  menu.setAttribute("role", "listbox");
  menu.hidden = true;
  document.body.append(menu);
  let current = null,
    active = 0,
    prefix = "",
    timer;
  function sync() {
    document.querySelectorAll("select[data-styled]").forEach((s) => {
      const b = s.nextElementSibling;
      b.firstChild.textContent =
        s.selectedOptions[0]?.textContent || "Выберите";
      b.disabled = s.disabled;
      b.setAttribute(
        "aria-label",
        b.dataset.label + " · " + b.firstChild.textContent,
      );
    });
  }
  function close() {
    if (current) {
      const b = current.nextElementSibling;
      b.setAttribute("aria-expanded", "false");
      b.removeAttribute("aria-activedescendant");
    }
    current = null;
    menu.hidden = true;
    prefix = "";
  }
  function place() {
    if (!current) return;
    if (!current.isConnected) return close();
    const r = current.nextElementSibling.getBoundingClientRect();
    const below = innerHeight - r.bottom - 14,
      above = r.top - 14;
    if (r.bottom < 0 || r.top > innerHeight) return close();
    const up = below < Math.min(290, menu.scrollHeight + 2) && above > below;
    Object.assign(menu.style, {
      left: Math.max(8, Math.min(r.left, innerWidth - r.width - 8)) + "px",
      width: Math.min(r.width, innerWidth - 16) + "px",
      maxHeight: Math.max(68, Math.min(290, up ? above : below)) + "px",
      top: up ? "auto" : r.bottom + 6 + "px",
      bottom: up ? innerHeight - r.top + 6 + "px" : "auto",
    });
  }
  function highlight(i) {
    active = Math.max(0, Math.min(i, menu.children.length - 1));
    for (const n of menu.children)
      n.classList.toggle("highlight", +n.dataset.optionIndex === active);
    const n = menu.children[active];
    if (!n) return;
    current.nextElementSibling.setAttribute("aria-activedescendant", n.id);
    if (n.offsetTop < menu.scrollTop) menu.scrollTop = n.offsetTop;
    if (n.offsetTop + n.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = n.offsetTop + n.offsetHeight - menu.clientHeight;
  }
  function open(s) {
    close();
    current = s;
    const b = s.nextElementSibling;
    b.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", b.dataset.label);
    menu.replaceChildren(
      ...Array.from(s.options, (opt, i) => {
        const n = document.createElement("div");
        n.id = "deskOption" + i;
        n.dataset.optionIndex = i;
        n.textContent = opt.textContent;
        n.setAttribute("role", "option");
        n.setAttribute("aria-selected", String(opt.selected));
        return n;
      }),
    );
    menu.hidden = false;
    place();
    highlight(s.selectedIndex);
  }
  function choose(i) {
    const s = current;
    if (!s || !s.options[i] || s.options[i].disabled) return;
    close();
    s.selectedIndex = i;
    s.nextElementSibling.focus({ preventScroll: true });
    s.dispatchEvent(new Event("input", { bubbles: true }));
    s.dispatchEvent(new Event("change", { bubbles: true }));
    sync();
  }
  menu.onmousedown = (e) => e.preventDefault();
  menu.onclick = (e) => {
    const n = e.target.closest("[role=option]");
    if (n) choose(+n.dataset.optionIndex);
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (
        current &&
        !menu.contains(e.target) &&
        !current.nextElementSibling.contains(e.target)
      )
        close();
    },
    true,
  );
  document.addEventListener("focusin", (e) => {
    if (current && e.target !== current.nextElementSibling) close();
  });
  document.addEventListener("change", () => queueMicrotask(sync));
  window.addEventListener("resize", place);
  document.addEventListener(
    "scroll",
    (e) => {
      if (e.target !== menu) place();
    },
    true,
  );
  return function mount() {
    close();
    for (const s of document.querySelectorAll(
      ".office select:not([data-styled]),#editor select:not([data-styled])",
    )) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "deskSelect";
      b.dataset.label =
        s.getAttribute("aria-label") ||
        s.closest("label")?.firstChild.textContent.trim() ||
        "Выбор";
      b.setAttribute("role", "combobox");
      b.setAttribute("aria-controls", menu.id);
      b.setAttribute("aria-haspopup", "listbox");
      b.setAttribute("aria-expanded", "false");
      b.innerHTML =
        '<span></span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></i>';
      s.dataset.styled = "";
      s.hidden = true;
      s.after(b);
      b.onclick = () => (current === s ? close() : open(s));
      b.onkeydown = (e) => {
        const k = e.key;
        if (k === "Tab" || k === "Escape") {
          if (current && k === "Escape") e.preventDefault();
          close();
          return;
        }
        if (
          e.ctrlKey ||
          e.metaKey ||
          !(
            ["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(k) ||
            k.length === 1
          )
        )
          return;
        e.preventDefault();
        if (k === "Enter" || k === " ") {
          current === s ? choose(active) : open(s);
          return;
        }
        if (current !== s) open(s);
        if (k === "Home") highlight(0);
        else if (k === "End") highlight(s.options.length - 1);
        else if (k === "ArrowDown" || k === "ArrowUp")
          highlight(active + (k === "ArrowDown" ? 1 : -1));
        else {
          clearTimeout(timer);
          prefix += k.toLowerCase();
          timer = setTimeout(() => (prefix = ""), 650);
          const i = Array.from(s.options).findIndex((o) =>
            o.textContent.toLowerCase().startsWith(prefix),
          );
          if (i >= 0) highlight(i);
        }
      };
    }
    sync();
  };
})();

function inDepartment(p,i) {
  return p.cat===i || !!p.extraCats?.includes(i);
}
function departmentCover(i) {
  if(i>=10){
    const cover=products.find(p=>inDepartment(p,i)&&p.photos?.length);
    if(cover)return `<img loading="lazy" src="${esc(cover.photos[0])}" alt="">`;
  }
  const image = [
    "material0",
    "surface2",
    "surface8",
    "material3",
    "material1",
    "material2",
  ][i];
  if (image) return `<img alt="" src="/portfolio/pokolenie-plitki/assets/${image}.webp">`;
  return (
    '<span class="deptIcon">' +
    icon(
      [
        "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
        "M5 6h14l2 15H3z M5 6V3h14v3 M9 13h6 M9 16h4",
        "M3 4h18v3H3z M5 7q0 7 8 8v5h6V7 M13 16h6",
        "M4 3v17h16v-4H8V3z",
      ][i - 6] || "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    ) +
    "</span>"
  );
}

const portfolioDemo=true, allowed=()=>false;
function liveStructure(){return {rows:categories.map((name,id)=>({name,id,menu:true,off:[]}))}}
function disabledFilters(){return []}
function gallery(p){return previewFinish(p,true)}
function demoInfo(){
 modal('<h2>Демонстрационная версия</h2><p>Вход в кабинет и отправка заявок будут доступны на основном сайте. Выбранные товары остаются в корзине этого браузера.</p><a class="primary" href="#basket">Моя корзина</a>')
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-account],a[href="#profile"]')){
  e.preventDefault();e.stopImmediatePropagation();dialog.close();location.hash='profile';return
 }
 if(e.target.closest('a[href^="mailto:"]')){
  e.preventDefault();e.stopImmediatePropagation();demoInfo()
 }
},true)
document.addEventListener('submit',e=>{
 if(e.target.id==='basketForm'||e.target.id==='search'||e.target.id==='sampleOrder'||e.target.matches('.gtTalk'))return
 e.preventDefault();e.stopImmediatePropagation();demoInfo()
},true)
