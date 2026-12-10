const crypto = require("node:crypto");
module.exports = function (db, origin, notify) {
  const {
    TWILIO_ACCOUNT_SID: sid,
    TWILIO_AUTH_TOKEN: token,
    TWILIO_NUMBER: number,
  } = process.env;
  const enabled = !!(sid && token && number);
  db.exec(
    "CREATE TABLE IF NOT EXISTS sms(room INTEGER PRIMARY KEY,phone TEXT UNIQUE);CREATE TABLE IF NOT EXISTS received(id TEXT PRIMARY KEY)",
  );
  const phone = (room) =>
    db.prepare("SELECT phone FROM sms WHERE room=?").get(room)?.phone;
  async function receive(req, res) {
    if (!enabled || req.method !== "POST" || req.url !== "/api/sms")
      return res.writeHead(404).end();
    req.setEncoding("utf8");
    let raw = "";
    for await (const part of req) {
      raw += part;
      if (raw.length > 64000) return res.writeHead(413).end();
    }
    const fields = new URLSearchParams(raw);
    const payload =
      origin +
      req.url +
      [...fields.keys()]
        .sort()
        .map((k) => k + fields.get(k))
        .join("");
    const expected = crypto.createHmac("sha1", token).update(payload).digest();
    const actual = Buffer.from(
      req.headers["x-twilio-signature"] || "",
      "base64",
    );
    if (
      actual.length !== expected.length ||
      !crypto.timingSafeEqual(actual, expected) ||
      fields.get("AccountSid") !== sid ||
      fields.get("To") !== number
    )
      return res.writeHead(403).end();
    const from = fields.get("From"),
      id = fields.get("MessageSid"),
      body = fields.get("Body")?.trim();
    if (!/^\+\d{7,15}$/.test(from) || !id || !body)
      return res.writeHead(400).end();
    db.exec("BEGIN IMMEDIATE");
    let room;
    try {
      if (
        db.prepare("INSERT OR IGNORE INTO received VALUES(?)").run(id).changes
      ) {
        room = db.prepare("SELECT room FROM sms WHERE phone=?").get(from)?.room;
        if (!room) {
          room = db
            .prepare("INSERT INTO rooms(visitor) VALUES(?)")
            .run("sms:" + from).lastInsertRowid;
          db.prepare("INSERT INTO sms VALUES(?,?)").run(room, from);
        }
        db.prepare(
          "INSERT INTO messages(room,staff,body,stamp) VALUES(?,0,?,?)",
        ).run(room, body, Date.now());
      }
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    if (room) notify(room);
    res.writeHead(200, { "Content-Type": "text/xml" }).end("<Response/>");
  }
  async function reply(to, body) {
    if (!enabled) return false;
    const response = await fetch(
      "https://api.twilio.com/2010-04-01/Accounts/" +
        encodeURIComponent(sid) +
        "/Messages.json",
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(12000),
        headers: {
          Authorization:
            "Basic " + Buffer.from(sid + ":" + token).toString("base64"),
        },
        body: new URLSearchParams({ To: to, From: number, Body: body }),
      },
    );
    return response.ok;
  }
  return { enabled, phone, receive, reply };
};
