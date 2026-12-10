const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const initial = require("node:vm").runInNewContext(
  fs.readFileSync(path.join(__dirname, "data/catalog.js"), "utf8") +
    ";products",
);
const rights = {
  goods: "Товары, категории, фильтры и меню",
  photo: "Фотографии",
  stock: "Остатки",
  files: "Импорт и экспорт",
  chat: "Переписка",
  sms: "SMS через оператора (нужен доступ к переписке)",
  setup: "Настройка чата",
  team: "Сотрудники и роли",
};
const check = (v, m = "Проверьте заполнение полей") => {
  if (!v) throw Error(m);
};
const text = (v) => {
  check(
    typeof v === "string" &&
      v.length < 500 &&
      !/[<>"'\x00]/.test(v) &&
      !(v in Object.prototype) &&
      v !== "prototype",
  );
  return v.trim();
};
const digest = (pass, salt) => crypto.scryptSync(pass, salt, 32);
module.exports = function (db, sessions, secret, hash) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY,v TEXT);CREATE TABLE IF NOT EXISTS goods(id TEXT PRIMARY KEY,v TEXT)",
  );
  const get = (k, f) =>
    JSON.parse(
      db.prepare("SELECT v FROM settings WHERE k=?").get(k)?.v || "null",
    ) ?? f;
  const put = (k, v) =>
    db
      .prepare("INSERT OR REPLACE INTO settings VALUES(?,?)")
      .run(k, JSON.stringify(v));
  const structure = () => get("structure", {revision:0, rows:[], global:[]});
  function saveStructure(data) {
    const old = structure();
    check(data.revision === old.revision, "Настройки уже изменены. Обновите страницу.");
    const names = new Set(), ids = new Set();
    const clean = (v, max=60) => {
      const t=text(v);
      check(t && t.length<=max && !/[&{}\\]/.test(t), "Проверьте название и специальные символы");
      return t;
    };
    const filters = list => [...new Set(list.map(v=>text(v)))];
    check(Array.isArray(data.rows) && data.rows.length>=Math.max(10,old.rows.length) && data.rows.length<=250);
    const rows=data.rows.map(r=>{
      check(Number.isInteger(r.id) && r.id>=0 && r.id<data.rows.length && !ids.has(r.id));
      ids.add(r.id);
      const name=clean(r.name), key=name.toLowerCase();
      check(!names.has(key),"Категория с таким названием уже есть");
      names.add(key);
      const attrs=[...new Set(r.attrs.map(a=>clean(a)))];
      check(!attrs.some(a=>["Цена","Категория","Производитель","Цвет","Страна","Наличие","Образец","Единица","Артикул"].includes(a)), "Это поле уже есть в карточке");
      return {id:r.id,name,menu:!!r.menu,unit:clean(r.unit,24),attrs,off:filters(r.off)};
    });
    check(rows.some(r=>r.menu),"Оставьте хотя бы одну категорию в меню");
    const next={revision:old.revision+1,rows,global:filters(data.global)};
    put("structure",next);
    return next;
  }
  const roles = () =>
    get("roles", {
      Администратор: Object.keys(rights),
      Разработчик: ["goods", "photo", "files", "setup"],
      Менеджер: ["chat", "stock", "goods", "photo"],
    });
  const users = () => get("users", []);
  const greeting = () => get("hello", "Ответ появится здесь.");
  const changed = () =>
    db
      .prepare("SELECT v FROM goods")
      .all()
      .map((r) => JSON.parse(r.v));
  function identity(sid, ip) {
    const s = sessions.get(sid);
    if (!s || s.customer || s.until < Date.now()) return null;
    const u =
      s.login === "admin"
        ? { login: "admin", role: "Администратор" }
        : users().find((x) => x.login === s.login);
    if (!u || u.disabled || (u.ips?.length && !u.ips.includes(ip))) return null;
    return {
      login: u.login,
      role: u.role,
      permissions: roles()[u.role] || [],
      ip,
    };
  }
  function login(data, ip) {
    const name = String(data.login || "admin")
        .trim()
        .toLowerCase(),
      pass = String(data.password || "");
    if (name === "admin")
      return crypto.timingSafeEqual(secret, hash(pass)) && name;
    const u = users().find((x) => x.login === name);
    return (
      u &&
      !u.disabled &&
      (!u.ips.length || u.ips.includes(ip)) &&
      crypto.timingSafeEqual(Buffer.from(u.key, "hex"), digest(pass, u.salt)) &&
      name
    );
  }
  function save(rows, can) {
    check(Array.isArray(rows) && rows.length && rows.length <= 5000);
    const map = new Map([...initial, ...changed()].map((p) => [p.id, p])),
      seen = new Set(),
      out = [];
    for (const row of rows) {
      const id = text(row.id);
      check(
        /^[a-zA-Z0-9_-]+$/.test(id) && !seen.has(id),
        "Неверный или повторный ID " + id,
      );
      seen.add(id);
      const old = map.get(id),
        p = old
          ? { ...old }
          : {
              id,
              pic: "#e8e5de",
              local: true,
              country: "",
              color: "",
              sample: false,
              attrs: {},
            };
      for (const [k, v] of Object.entries(row)) {
        if (
          k === "id" ||
          JSON.stringify(v) ===
            JSON.stringify(
              p[k] ??
                (k === "photos"
                  ? []
                  : k === "stock"
                    ? null
                    : k === "description"
                      ? ""
                      : undefined),
            )
        )
          continue;
        if (k === "stock") {
          check(
            can("stock") && (v === null || (Number.isFinite(v) && v >= 0)),
            "Проверьте остаток и право доступа",
          );
          p.stock = v;
        } else if (k === "photos") {
          check(
            can("photo") &&
              Array.isArray(v) &&
              v.every((s) =>
                (typeof s === "string" && /^assets\/xrock\/[a-z]+\.webp$/.test(s)) || /^data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/]+=*$/.test(s),
              ),
            "Проверьте фото и доступ",
          );
          p.photos = v;
        } else {
          check(can("goods"), "Нет права менять карточку");
          if (["name", "brand", "country", "color", "unit"].includes(k))
            p[k] = text(v);
          else if (k === "attrs")
            p.attrs = Object.fromEntries(
              Object.entries(v).map(([a, b]) => [text(a), text(String(b))]),
            );
          else if (k === "description")
            p.description = String(v).slice(0, 12000);
          else if (k === "sample") p.sample = !!v;
          else if (k === "price" || k === "cat") p[k] = v;
          else if (k === "extraCats") {
            const count = Math.max(10,structure().rows.length);
            check(Array.isArray(v) && v.every(i=>Number.isInteger(i) && i>=0 && i<count),"Неизвестная категория");
            p.extraCats = [...new Set(v)];
          }
          else if (k === "hiddenFilters") {
            check(Array.isArray(v));
            p[k] = v.map(text);
          }
        }
      }
      check(
        p.name &&
          p.brand &&
          p.unit &&
          ((p.xrGroup && p.price === null) || (Number.isFinite(p.price) && p.price > 0)) &&
          Number.isInteger(p.cat) &&
          p.cat >= 0 &&
          p.cat < Math.max(10,structure().rows.length),
        "Проверьте товар " + id,
      );
      if (!old)
        check(
          can("goods") && p.attrs.Артикул,
          "Для нового товара нужен артикул",
        );
      if (p.extraCats) p.extraCats=p.extraCats.filter(i=>i!==p.cat);
      map.set(id, p);
      out.push(p);
    }
    const sku = new Set();
    for (const p of map.values())
      if (p.attrs.Артикул) {
        const k = (p.brand + "|" + p.attrs.Артикул).toLowerCase();
        check(!sku.has(k), "Повтор артикула " + k);
        sku.add(k);
      }
    db.exec("BEGIN IMMEDIATE");
    try {
      for (const p of out)
        db.prepare("INSERT OR REPLACE INTO goods VALUES(?,?)").run(
          p.id,
          JSON.stringify(p),
        );
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    return out;
  }
  async function handle(route, post, data, who, send, sid) {
    const can = (k) => who?.permissions.includes(k);
    if (route === "/api/catalog") return send(200, changed());
    if (route === "/api/me")
      return send(200, {
        who,
        structure:structure(),
        rights,
        smsReady: !!(
          process.env.TWILIO_ACCOUNT_SID &&
          process.env.TWILIO_AUTH_TOKEN &&
          process.env.TWILIO_NUMBER
        ),
        hello: greeting(),
        ...(can("team")
          ? { roles: roles(), users: users().map(({ key, salt, ...u }) => u) }
          : {}),
      });
    if (!who || !post) return send(403, {});
    try {
      if (route === "/api/structure") {
        if (!can("goods")) return send(403,{error:"Нет доступа к каталогу"});
        return send(200,saveStructure(data));
      }
      if (route === "/api/save") return send(200, save(data.rows, can));
      if (route === "/api/excel" && can("files")) {
        const python =
          process.env.PYTHON ||
          path.join(
            require("os").homedir(),
            ".cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe",
          );
        const child = require("child_process").spawn(
          fs.existsSync(python) ? python : "python",
          ["-X", "utf8", path.join(__dirname, "sheet.py")],
          { windowsHide: true, timeout: 30000 },
        );
        const chunks = [];
        child.stdout.on("data", (x) => chunks.push(x));
        child.stderr.resume();
        child.stdin.on("error", () => {});
        child.stdin.end(JSON.stringify(data));
        await new Promise((ok, fail) => {
          child.on("error", fail);
          child.on("close", (n) =>
            n ? fail(Error("Проверьте Excel и установку openpyxl")) : ok(),
          );
        });
        return send(200, JSON.parse(Buffer.concat(chunks).toString()));
      }
      if (route === "/api/settings" && can("setup")) {
        put("hello", text(data.hello));
        return send(200, {});
      }
      if (!can("team")) return send(403, {});
      if (route === "/api/role") {
        const r = roles(),
          name = text(data.name);
        check(
          name && name !== "Администратор",
          "Права администратора закреплены",
        );
        r[name] = Object.keys(rights).filter((k) =>
          data.permissions.includes(k),
        );
        put("roles", r);
      } else if (route === "/api/user") {
        const list = users(),
          login = text(data.login).toLowerCase(),
          role = text(data.role);
        check(login && login !== "admin" && Object.hasOwn(roles(), role));
        let u = list.find((x) => x.login === login);
        if (!u) {
          u = { login };
          list.push(u);
        }
        if (data.password || !u.key) {
          check(data.password?.length >= 10, "Пароль от 10 символов");
          u.salt = crypto.randomBytes(16).toString("hex");
          u.key = digest(data.password, u.salt).toString("hex");
        }
        u.ips = data.ips.split(/[\s,]+/).filter(Boolean);
        check(
          u.ips.every((ip) => require("net").isIP(ip)),
          "Некорректный IP",
        );
        u.role = role;
        u.disabled = !!data.disabled;
        put("users", list);
        for (const [id, s] of sessions)
          if (s.login === login) sessions.delete(id);
      } else return send(404, {});
      return send(200, {});
    } catch (e) {
      return send(400, { error: e.message });
    }
  }
  return { identity, login, handle, greeting };
};
