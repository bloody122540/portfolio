// Node.js 24. Private storage stays outside the public directory.
const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto"),
  os = require("node:os");
const { DatabaseSync } = require("node:sqlite");
const port = Number(process.env.PORT || 4886),
  origin = new URL(process.env.PUBLIC_ORIGIN || "http://127.0.0.1:" + port)
    .origin;
const dir =
  process.env.CHAT_DIR ||
  path.join(process.env.LOCALAPPDATA || os.homedir(), "GenerationTileOffice06");
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const token = () => crypto.randomBytes(32).toString("hex"),
  hash = (s) => crypto.createHash("sha256").update(s).digest();
const keyFile = path.join(dir, "password.txt");
if (!process.env.CHAT_PASSWORD && !fs.existsSync(keyFile))
  fs.writeFileSync(keyFile, token().slice(0, 24), { mode: 0o600 });
const secret = hash(
  process.env.CHAT_PASSWORD || fs.readFileSync(keyFile, "utf8").trim(),
);
const db = new DatabaseSync(path.join(dir, "chat.sqlite"));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY,visitor TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,room INTEGER,staff INTEGER,body TEXT,stamp INTEGER,seen INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS thread ON messages(room,id);`);
db.exec(
  "CREATE TABLE IF NOT EXISTS customers(email TEXT PRIMARY KEY,name TEXT,salt TEXT,key TEXT)",
);
const sessions = new Map(),
  streams = new Set(),
  limits = new Map();
const office = require("./office.cjs")(db, sessions, secret, hash);
const sms = require("./sms.cjs")(db, origin, notify);
function notify(room) {
  for (const s of streams)
    if (s.staff || s.room === room) s.res.write("data: refresh\n\n");
}
setInterval(() => {
  for (const s of streams) {
    if (s.staff && !office.identity(s.sid, s.ip)?.permissions.includes("chat"))
      s.res.end();
    else s.res.write(": heartbeat\n\n");
  }
  for (const m of [sessions, limits])
    for (const [k, v] of m) if ((v.until || v) < Date.now()) m.delete(k);
}, 15000).unref();
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  woff2: "font/woff2",
  woff: "font/woff",
  ttf: "font/ttf",
  json: "application/json",
  avif: "image/avif",
  ico: "image/x-icon",
};
http
  .createServer(async (req, res) => {
    const send = (status, value) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(value));
    };
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    try {
      if (req.headers.host !== new URL(origin).host) return send(403, {});
      const u = new URL(req.url, origin),
        route = u.pathname;
      if (!route.startsWith("/api/")) {
        const name = decodeURIComponent(route === "/" ? "/index.html" : route),
          ext = name.split(".").pop();
        if (
          !Object.hasOwn(types, ext) ||
          !/^\/(index\.html|manager\.html|inbox\.html|sitemap\.html|(?:references|assets|css|js|vendor|data|pages)\/[\w.\-/ А-Яа-яёЁ]+)$/.test(
            name,
          ) ||
          name.includes("..")
        )
          return send(404, {});
        const file = path.join(__dirname, name);
        if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile())
          return send(404, {});
        // Revalidate public assets when changed. Private API responses remain no-store.
        const stat=fs.statSync(file);
        const tag='W/"'+stat.size+'-'+stat.mtimeMs+'"';
        const media=/^(webp|png|jpg|jpeg|avif|woff2?|ttf|svg|ico)$/.test(ext);
        res.setHeader("Cache-Control",media?"private, max-age=3600":"private, no-cache");
        res.setHeader("ETag",tag);
        res.setHeader("Vary","Accept-Encoding");
        if(req.headers["if-none-match"]===tag){res.writeHead(304);res.end();return;}
        res.setHeader("Content-Type", types[ext]);
        if(/^(html|css|js|json|svg)$/.test(ext) && stat.size>1024 && /\bgzip\b/.test(req.headers["accept-encoding"]||"")){
          res.setHeader("Content-Encoding","gzip");
          require("node:stream").pipeline(fs.createReadStream(file),require("node:zlib").createGzip({level:4}),res,()=>{});
          return;
        }
        fs.createReadStream(file)
          .on("error", () => res.destroy())
          .pipe(res);
        return;
      }
      if (route === "/api/sms") return await sms.receive(req, res);
      if (req.headers.origin && req.headers.origin !== origin)
        return send(403, {});
      const cookies = Object.fromEntries(
        (req.headers.cookie || "").split(";").map((x) => x.trim().split("=")),
      );
      const cookie = (key, v, age) =>
        res.setHeader(
          "Set-Cookie",
          key +
            "=" +
            v +
            "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
            age +
            (origin.startsWith("https:") ? "; Secure" : ""),
        );
      const ip =
        process.env.TRUST_LOCAL_PROXY === "1"
          ? String(req.headers["x-real-ip"] || "")
          : req.socket.remoteAddress;
      if (!require("net").isIP(ip)) return send(403, {});
      const sid = cookies.gtStaff06,
        staff = u.searchParams.has("staff"),
        post = req.method === "POST";
      let data = {};
      if (post) {
        if (
          req.headers.origin !== origin ||
          req.headers["content-type"] !== "application/json"
        )
          return send(403, {});
        const k = req.socket.remoteAddress + route,
          limit = limits.get(k) || { until: Date.now() + 60000, n: 0 };
        limits.set(k, limit);
        if (
          ++limit.n >
          (["/api/login", "/api/signin", "/api/register"].includes(route)
            ? 15
            : 150)
        )
          return send(429, {});
        let raw = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          raw += chunk;
          if (
            raw.length > (route.startsWith("/api/office/") ? 32000000 : 16000)
          )
            return send(413, {});
        }
        data = JSON.parse(raw);
      }
      if (route === "/api/customer") {
        const s = sessions.get(sid);
        return send(200, s?.until > Date.now() ? s.customer || null : null);
      }
      if (post && (route === "/api/register" || route === "/api/signin")) {
        const email = String(data.login || "")
            .trim()
            .toLowerCase(),
          pass = String(data.password || ""),
          name = String(data.name || "").trim();
        const staffLogin = route === "/api/signin" && office.login(data, ip);
        let customer;
        if (!staffLogin) {
          let record = db
            .prepare("SELECT * FROM customers WHERE email=?")
            .get(email);
          if (route === "/api/register") {
            if (
              !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
              email.length > 254 ||
              !name ||
              name.length > 90 ||
              pass.length < 8
            )
              return send(400, {
                error: "Укажите имя, почту и пароль от 8 символов.",
              });
            if (record)
              return send(409, {
                error: "Этот адрес уже зарегистрирован. Войдите с паролем.",
              });
            const salt = token(),
              key = crypto.scryptSync(pass, salt, 32).toString("hex");
            db.prepare("INSERT INTO customers VALUES(?,?,?,?)").run(
              email,
              name,
              salt,
              key,
            );
            record = { name };
          } else if (
            !record ||
            !crypto.timingSafeEqual(
              Buffer.from(record.key, "hex"),
              crypto.scryptSync(pass, record.salt, 32),
            )
          )
            return send(401, {});
          customer = { name: record.name, email };
        }
        const id = token();
        sessions.delete(sid);
        sessions.set(id, {
          login: staffLogin || null,
          customer,
          until: Date.now() + 28800000,
        });
        cookie("gtStaff06", id, 28800);
        return send(200, { customer });
      }
      if (route === "/api/login" && post) {
        const login = office.login(data, ip);
        if (!login) return send(401, {});
        const id = token();
        sessions.set(id, { login, until: Date.now() + 28800000 });
        cookie("gtStaff06", id, 28800);
        return send(200, {});
      }
      if (route === "/api/logout" && post) {
        sessions.delete(sid);
        cookie("gtStaff06", "", 0);
        return send(200, {});
      }
      const who = office.identity(sid, ip);
      if (route.startsWith("/api/office/"))
        return await office.handle(
          route.replace("/office/", "/"),
          post,
          data,
          who,
          send,
          sid,
        );
      if (staff && !who?.permissions.includes("chat")) return send(401, {});
      let room = Number(u.searchParams.get("room")) || 0;
      if (!staff) {
        let id = cookies.gtVisitor06;
        if (!/^[a-f0-9]{64}$/.test(id || "")) {
          id = token();
          cookie("gtVisitor06", id, 2592000);
        }
        const key = hash(id).toString("hex");
        db.prepare("INSERT OR IGNORE INTO rooms(visitor) VALUES(?)").run(key);
        room = db.prepare("SELECT id FROM rooms WHERE visitor=?").get(key).id;
      }
      if (route === "/api/events" && !post) {
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "X-Accel-Buffering": "no",
        });
        res.write("retry: 2000\ndata: refresh\n\n");
        const s = { res, room, staff, sid, ip };
        streams.add(s);
        res.on("close", () => streams.delete(s));
        return;
      }
      if (route === "/api/state" && !post) {
        const rooms = staff
          ? db
              .prepare(
                "SELECT room,max(id) AS last,body,sum(staff=0 AND seen=0) AS unread FROM messages GROUP BY room ORDER BY last DESC",
              )
              .all()
          : [];
        const canSMS = staff && who.permissions.includes("sms");
        if (staff && sms.phone(room) && !canSMS) return send(403, {});
        const messages = db
          .prepare(
            "SELECT id,staff,body,stamp,seen FROM messages WHERE room=? ORDER BY id",
          )
          .all(room);
        return send(200, {
          rooms: rooms
            .filter((t) => canSMS || !sms.phone(t.room))
            .map((t) => ({ ...t, phone: sms.phone(t.room) })),
          messages,
          room,
          hello: office.greeting(),
        });
      }
      if (
        !post ||
        !room ||
        !db.prepare("SELECT id FROM rooms WHERE id=?").get(room)
      )
        return send(400, {});
      const phone = sms.phone(room);
      if (phone && (!staff || !who.permissions.includes("sms")))
        return send(403, {});
      if (route === "/api/send" || (route === "/api/basket" && !staff)) {
        const body = String(data.body || "").trim();
        if (!body || body.length > (route === "/api/basket" ? 14000 : 2000)) return send(400, {});
        if (phone && !(await sms.reply(phone, body))) return send(502, {});
        db.prepare(
          "INSERT INTO messages(room,staff,body,stamp) VALUES(?,?,?,?)",
        ).run(room, +staff, body, Date.now());
        notify(room);
      } else if (route === "/api/read") {
        if (
          db
            .prepare(
              "UPDATE messages SET seen=1 WHERE room=? AND staff<>? AND id<=? AND seen=0",
            )
            .run(room, +staff, Number(data.id)).changes
        )
          notify(room);
      } else return send(404, {});
      send(200, {});
    } catch {
      if (!res.headersSent) send(400, {});
      else res.end();
    }
  })
  .listen(port, "127.0.0.1", () => console.log(origin, dir));
