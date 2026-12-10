(() => {
  const staff = !!document.getElementById("inbox"),
    local = location.protocol === "file:",
    base = "http://127.0.0.1:4886/";
  const root = document.createElement("div");
  root.className = "liveChat " + (staff ? "desk" : "widget");
  (staff ? document.querySelector("#inbox") : document.body).append(root);
  const find = (s) => root.querySelector(s);
  let room = 0,
    stream,
    serial = 0,
    latest = 0,
    connected = false;
  const drafts = new Map();
  const escape = (s) =>
    String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const bubble =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/><path d="M8 10h8m-8 4h5"/></svg>';
  const launcher =
    '<button class="chatLaunch" aria-label="Чат с продавцом" aria-expanded="false" aria-controls="chatPanel">' +
    bubble +
    "<span>Чат</span><b hidden></b></button>";
  function shell() {
    root.innerHTML =
      (staff ? "" : launcher) +
      '<section id="chatPanel" aria-label="Переписка" ' +
      (staff ? "" : "hidden") +
      '><div class="chatHead"><strong>' +
      (staff ? "Диалоги" : "Чат с продавцом") +
      '</strong><button class="chatClose" aria-label="' +
      (staff ? "Выйти" : "Закрыть чат") +
      '">' +
      (staff ? "Выйти" : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>') +
      '</button></div><div class="chatGrid">' +
      (staff ? '<div class="threads" aria-label="Покупатели"></div>' : "") +
      '<div class="conversation"><strong class="who"></strong><small class="connection" role="status"></small><div class="messages" role="log" aria-live="polite"></div><form class="compose"><textarea rows="2" maxlength="2000" required aria-label="Сообщение" placeholder="Напишите сообщение"></textarea><button aria-label="Отправить сообщение"><svg viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></form></div></div></section>';
    if (!staff)
      find(".chatLaunch").onclick = () => toggle(find("#chatPanel").hidden);
    find(".chatClose").onclick = async () => {
      if (!staff) return toggle(false);
      try {
        await api("logout", {});
        login();
      } catch {
        status("Не удалось выйти. Повторите попытку.");
      }
    };
    const form = find(".compose"),
      field = find("textarea");
    field.oninput = () => drafts.set(room, field.value);
    field.onkeydown = (e) => {
      if (
        e.key === "Enter" &&
        !e.shiftKey &&
        !e.isComposing &&
        !matchMedia("(pointer:coarse)").matches
      ) {
        e.preventDefault();
        form.requestSubmit();
      }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const text = field.value.trim(),
        target = room,
        button = form.querySelector("button");
      if (!text || button.disabled) return;
      button.disabled = true;
      try {
        if (
          staff &&
          find(".who").textContent.startsWith("Ответ по SMS") &&
          !confirm("Отправить платное SMS через оператора?")
        )
          return;
        await api("send", { body: text });
        if (drafts.get(target)?.trim() === text) drafts.delete(target);
        if (room === target && field.value.trim() === text) field.value = "";
        await refresh();
      } catch {
        status("Сообщение не отправлено. Повторите попытку.");
      } finally {
        button.disabled = false;
      }
    };
  }
  function toggle(open) {
    find("#chatPanel").hidden = !open;
    find(".chatLaunch").setAttribute("aria-expanded", open);
    if (open) {
      find(".chatClose").focus();
      if (!local) {
        refresh();
        find(".messages").scrollTop = find(".messages").scrollHeight;
      }
    } else find(".chatLaunch").focus();
  }
  document.addEventListener("keydown", (e) => {
    if (!staff && e.key === "Escape" && !find("#chatPanel").hidden)
      toggle(false);
  });
  const url = (action) =>
    "/api/" + action + "?room=" + room + (staff ? "&staff=1" : "");
  async function api(action, data) {
    const r = await fetch(
      url(action),
      data
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        : {},
    );
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  }
  function status(text) {
    const n = find(".connection");
    if (n) n.textContent = text;
  }
  function login() {
    stream?.close();
    stream = null;
    room = 0;
    latest = 0;
    serial++;
    drafts.clear();
    root.innerHTML =
      '<form class="staffLogin"><label>Логин<input name="login" value="admin" autocomplete="username"></label><label>Пароль продавца<input type="password" required autocomplete="current-password"></label><button class="primary">Войти в чат</button><small role="alert"></small></form>';
    find("form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("login", {
          login: find("[name=login]").value,
          password: find("[type=password]").value,
        });
        shell();
        refresh();
      } catch (err) {
        find("small").textContent =
          err.message === "401"
            ? "Проверьте пароль"
            : "Не удалось войти. Попробуйте позже.";
      }
    };
  }
  function connect() {
    if (stream) return;
    stream = new EventSource(url("events"));
    stream.onopen = () => (connected = true);
    stream.onmessage = refresh;
    stream.onerror = () => {
      connected = false;
      status("Восстанавливаем соединение…");
      if (staff)
        setTimeout(() => {
          if (stream) refresh();
        }, 2000);
    };
  }
  function mark() {
    if (!latest || document.hidden || find("#chatPanel")?.hidden) return;
    api("read", { id: latest }).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (!local && stream && !document.hidden) refresh();
  });
  async function refresh() {
    const version = ++serial;
    try {
      const state = await api("state");
      if (version !== serial) return;
      connect();
      if (staff) {
        const list = find(".threads");
        const html =
          state.rooms
            .map(
              (t) =>
                '<button data-room="' +
                t.room +
                '" aria-pressed="' +
                (room === t.room) +
                '">' +
                (t.phone
                  ? "SMS · " + escape(t.phone)
                  : "Покупатель № " + t.room) +
                (t.unread ? " <b>" + t.unread + "</b>" : "") +
                "<small>" +
                escape(t.body.slice(0, 90)) +
                "</small></button>",
            )
            .join("") || "<p>Новых обращений пока нет.</p>";
        if (list.dataset.last !== html) {
          list.innerHTML = html;
          list.dataset.last = html;
        }
        list.onclick = (e) => {
          const b = e.target.closest("[data-room]");
          if (!b) return;
          room = Number(b.dataset.room);
          latest = 0;
          find("textarea").value = drafts.get(room) || "";
          find(".messages").replaceChildren();
          refresh();
        };
        if (!room && state.rooms.length) {
          room = state.rooms[0].room;
          return refresh();
        }
        find(".conversation").hidden = !room;
        find(".who").textContent = state.rooms.find((t) => t.room === room)
          ?.phone
          ? "Ответ по SMS · " + state.rooms.find((t) => t.room === room).phone
          : room
            ? "Покупатель № " + room
            : "";
      } else {
        const count = state.messages.filter((m) => m.staff && !m.seen).length;
        find(".chatLaunch b").hidden = !count;
        find(".chatLaunch b").textContent = count;
      }
      status("Переписка сохраняется. " + (staff ? "" : state.hello));
      const log = find(".messages"),
        bottom = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
      const html =
        state.messages
          .map(
            (m) =>
              '<div class="msg ' +
              (!!m.staff === staff ? "mine" : "") +
              '">' +
              escape(m.body) +
              "<small>" +
              (m.staff ? "Продавец" : "Покупатель") +
              " · " +
              new Date(m.stamp).toLocaleString("ru-RU", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              }) +
              (!!m.staff === staff && m.seen ? " · Прочитано" : "") +
              "</small></div>",
          )
          .join("") ||
        "<p>Здравствуйте! Подскажите, что вы ищете. Если уже выбрали материал, напишите название или артикул.</p>";
      if (log.dataset.last !== html || !log.firstChild) {
        log.innerHTML = html;
        log.dataset.last = html;
        if (bottom || !latest) log.scrollTop = log.scrollHeight;
      }
      latest = state.messages.at(-1)?.id || 0;
      if (state.messages.some((m) => !!m.staff !== staff && !m.seen)) mark();
    } catch (err) {
      if (version !== serial) return;
      if (staff && err.message === "401") return login();
      status("Нет связи с сервером. Повторяем подключение…");
      if (!stream) setTimeout(refresh, 3500);
    }
  }
  if (!staff)
    sendSampleRequest = async (body) => {
      await api("send", { body });
      await refresh();
    };
  shell();
  if (!staff)
    document.addEventListener("click", (e) => {
      if (e.target.closest(".openLiveChat")) {
        const box = e.target.closest("dialog"),
          id = box?.querySelector("#request")?.dataset.id;
        const product = id && item(id);
        if (
          !local &&
          product &&
          (!find("textarea").value ||
            find("textarea").value === find("textarea").dataset.suggestion)
        ) {
          const tone = currentTone(product);
          find("textarea").value =
            "Здравствуйте! Интересует " +
            product.brand +
            " " +
            product.name +
            (product.attrs.Артикул
              ? ", артикул " + product.attrs.Артикул
              : "") +
            (tone ? ", оттенок " + tone[0] : "") +
            ". Подскажите наличие и стоимость.";
          find("textarea").dataset.suggestion = find("textarea").value;
          find("textarea").dispatchEvent(new Event("input"));
        }
        box?.close();
        toggle(true);
      }
    });
  if (local) {
    const note =
      '<p class="localNote">Для переписки запустите Start-chat.cmd в папке сайта и <a href="' +
      base +
      (staff ? "inbox.html" : "?chat=1") +
      '">откройте чат на сервере</a>.</p>';
    if (staff) root.innerHTML = note;
    else find(".chatGrid").innerHTML = note;
  } else {
    refresh();
    if (!staff && new URLSearchParams(location.search).has("chat"))
      toggle(true);
  }
})();
