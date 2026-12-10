// Координаты самой организации, а не центра окна Яндекс Карт.
const showroom = { lat: 55.603778, lon: 37.480791, oid: "141444748377" };
const routeUrl =
  "https://yandex.ru/maps/?rtext=~" +
  showroom.lat +
  "%2C" +
  showroom.lon +
  "&rtt=auto";
const mapWidget =
  "https://yandex.ru/map-widget/v1/?mode=poi&poi%5Buri%5D=ymapsbm1%3A%2F%2Forg%3Foid%3D" +
  showroom.oid +
  "&ll=" +
  showroom.lon +
  "%2C" +
  showroom.lat +
  "&z=17&scroll=false";
function showroomBlock(contact = false) {
  const title = contact ? "<h1>Шоурум в Москве</h1>" : "<h2>Как добраться</h2>";
  return `<section class="wrap visit" id="showroom" tabindex="-1"><div>${title}<address>Калужское шоссе, 2, строение 1<br><strong>Вход 5, павильон Г16</strong></address><p>Рядом находится метро Корниловская. У входа № 5 ориентируйтесь на указатели к павильону Г16.</p><div class="directions"><a class="primary" href="${routeUrl}" target="_blank" rel="noopener">Построить маршрут</a><a class="underline" href="${mapUrl}" target="_blank" rel="noopener">Открыть Яндекс Карты</a></div>${contact ? `<div class="visitContacts">${phone}<a href="mailto:${mail}">${mail}</a>${socials()}${formButton("Записаться в салон")}</div>` : `<a class="visitPhone" href="tel:+79165586400">+7 (916) 558 64 00</a>`}</div><div class="mapFrame"><iframe title="Поколение плитки на Яндекс Картах, Москва, Калужское шоссе, 2с1" loading="${contact ? "eager" : "lazy"}" src="${mapWidget}" allowfullscreen></iframe></div></section>`;
}
function mountShowroom(route, id) {
  const slot = document.querySelector("#visitSlot");
  if (route === "salon" || ["edit", "manager", "profile"].includes(route))
    slot.replaceChildren();
  else if (!slot.firstElementChild) slot.innerHTML = showroomBlock();
  if (route === "salon" && id === "map") {
    const block = document.querySelector("#showroom");
    block.focus({ preventScroll: true });
    block.scrollIntoView({ block: "start" });
  }
}
