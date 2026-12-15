(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function spin() {
    if (reduced.matches) return;
    document.querySelectorAll(".brandMark:not(.spinning)").forEach(mark => {
      mark.classList.add("spinning");
    });
  }
  requestAnimationFrame(() => requestAnimationFrame(spin));
  function finish(event) {
    if (event.animationName === "petalTurn")
      event.target.closest(".brandMark")?.classList.remove("spinning");
  }
  document.addEventListener("animationend", finish);
  document.addEventListener("animationcancel", finish);
  document.addEventListener("click", event => {
    const link = event.target.closest("header .brand, footer .salonBrand");
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    if (location.hash === "#home" || (!location.hash && document.body.dataset.route === "home")) {
      spin();
    } else {
      window.addEventListener("hashchange", () => requestAnimationFrame(spin), {once:true});
    }
  }, true);
})();
