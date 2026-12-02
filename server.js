const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { URL } = require("node:url");
const Database = require("better-sqlite3");
const data = require("./js/data.js");

const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 4173);
const ROOT = __dirname;
const DATABASE_PATH = path.join(ROOT, "database.db");
const SESSION_COOKIE = "medicare_admin_session";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const MAX_BODY_BYTES = 64 * 1024;
const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requiredEnvironment(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} in the environment before starting MediCare.`);
  return value;
}

const adminEmail = requiredEnvironment("MEDICARE_ADMIN_EMAIL").trim().toLowerCase();
const adminPassword = requiredEnvironment("MEDICARE_ADMIN_PASSWORD");
if (adminEmail === "admin@example.com"
  || adminPassword === "replace-with-a-long-random-password") {
  throw new Error("Replace the example database and admin values before starting MediCare.");
}
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}
if (adminPassword.length < 12 || adminPassword.length > 256) {
  throw new Error("MEDICARE_ADMIN_PASSWORD must be between 12 and 256 characters.");
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
  throw new Error("MEDICARE_ADMIN_EMAIL must be a valid email address.");
}

const db = new Database(DATABASE_PATH);
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

function query(sql, params = []) {
  const statement = db.prepare(sql);
  if (statement.reader) {
    const rows = statement.all(...params).map(row =>
      typeof row.record === "string" ? { ...row, record: JSON.parse(row.record) } : row
    );
    return { rows, rowCount: rows.length };
  }
  const result = statement.run(...params);
  return {
    rows: result.lastInsertRowid ? [{ id: Number(result.lastInsertRowid) }] : [],
    rowCount: result.changes,
    insertId: Number(result.lastInsertRowid)
  };
}

function sendJson(response, status, value, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers
  });
  response.end(JSON.stringify(value));
}

function sendError(response, error) {
  if (error instanceof HttpError) {
    sendJson(response, error.status, { error: error.message });
    return;
  }
  if (error.code === "SQLITE_CONSTRAINT_UNIQUE" || error.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
    sendJson(response, 409, { error: "A directory record with that name already exists." });
    return;
  }
  console.error("MediCare request failed:", error);
  sendJson(response, 500, { error: "The request could not be completed. Please try again." });
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
}

function requireSameOrigin(request) {
  const origin = request.headers.origin;
  if (!origin || !request.headers.host) throw new HttpError(403, "A same-origin request is required.");
  let originHost;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    throw new HttpError(403, "A same-origin request is required.");
  }
  if (originHost !== request.headers.host.toLowerCase()) {
    throw new HttpError(403, "A same-origin request is required.");
  }
}

function readSessionToken(request) {
  const cookie = request.headers.cookie || "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([a-f0-9]{64})(?:;|$)`));
  return match ? match[1] : null;
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function sessionCookie(token, maxAge) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function requireAdmin(request) {
  const token = readSessionToken(request);
  if (!token) throw new HttpError(401, "Admin login is required.");
  const result = query(
    "SELECT 1 FROM medicare_admin_sessions WHERE token_hash = ? AND expires_at > ?",
    [hashToken(token), Math.floor(Date.now() / 1000)]
  );
  if (!result.rowCount) throw new HttpError(401, "Admin login is required.");
  return token;
}

function textField(value, label, maxLength, optional = false) {
  if (optional && (value === undefined || value === null || value === "")) return "";
  if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
    throw new HttpError(400, `${label} is required and must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

function validHttpUrl(value, label) {
  const urlValue = textField(value, label, 500);
  try {
    const url = new URL(urlValue);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
  } catch {
    throw new HttpError(400, `${label} must be a valid HTTP or HTTPS URL.`);
  }
  return urlValue;
}

function districtSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function validateHospital(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Hospital data must be an object.");
  }
  const province = data.provinces.find(item => item.name === body.province);
  const district = typeof body.district === "string" ? body.district : "";
  if (!province || !province.districts.some(name => districtSlug(name) === district)) {
    throw new HttpError(400, "Choose a district that belongs to a valid province.");
  }
  if (!Array.isArray(body.coordinates) || body.coordinates.length !== 2
    || !Number.isFinite(body.coordinates[0]) || body.coordinates[0] < -90 || body.coordinates[0] > 90
    || !Number.isFinite(body.coordinates[1]) || body.coordinates[1] < -180 || body.coordinates[1] > 180) {
    throw new HttpError(400, "Valid latitude and longitude coordinates are required.");
  }
  if (!Array.isArray(body.specialties) || body.specialties.length > 20
    || body.specialties.some(value => typeof value !== "string" || !value.trim() || value.length > 80)) {
    throw new HttpError(400, "Services must be a list of up to 20 names.");
  }
  if (typeof body.emergency !== "boolean") {
    throw new HttpError(400, "Emergency status must be selected.");
  }
  const source = textField(body.source, "Source", 120);
  return {
    name: textField(body.name, "Hospital name", 120),
    location: textField(body.location, "Location", 180),
    coordinates: body.coordinates,
    district,
    province: province.name,
    type: textField(body.type, "Hospital type", 80),
    specialties: [...new Set(body.specialties.map(value => value.trim()))],
    description: textField(body.description, "Description", 500, true),
    phone: textField(body.phone, "Phone", 40, true),
    emergency: body.emergency,
    source,
    sourceLabel: textField(body.sourceLabel || source, "Source label", 120),
    sourceUrl: validHttpUrl(body.sourceUrl, "Source URL")
  };
}

function validateDoctor(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Doctor data must be an object.");
  }
  return {
    name: textField(body.name, "Doctor name", 120),
    specialty: textField(body.specialty, "Specialty", 100),
    designation: textField(body.designation, "Designation", 140),
    hospital: textField(body.hospital, "Hospital", 120),
    source: textField(body.source, "Source", 120),
    sourceUrl: validHttpUrl(body.sourceUrl, "Source URL")
  };
}

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS medicare_hospitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL COLLATE NOCASE UNIQUE,
      record TEXT NOT NULL CHECK (json_valid(record))
    );
    CREATE TABLE IF NOT EXISTS medicare_doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hospital TEXT NOT NULL COLLATE NOCASE,
      record TEXT NOT NULL CHECK (json_valid(record))
    );
    CREATE TABLE IF NOT EXISTS medicare_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS medicare_admin_sessions (
      token_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS medicare_admin_sessions_expiry
      ON medicare_admin_sessions (expires_at);
  `);

  db.transaction(() => {
    const seeded = query(
      "SELECT 1 FROM medicare_metadata WHERE key = 'directory_seeded_v1'"
    );
    if (!seeded.rowCount) {
      for (const hospital of data.hospitals) {
        query(
          "INSERT INTO medicare_hospitals (id, name, record) VALUES (?, ?, ?)",
          [hospital.id, hospital.name, JSON.stringify(hospital)]
        );
      }
      for (const doctor of data.doctors) {
        query(
          "INSERT INTO medicare_doctors (id, hospital, record) VALUES (?, ?, ?)",
          [doctor.id, doctor.hospital, JSON.stringify(doctor)]
        );
      }
      query(
        "INSERT INTO medicare_metadata (key, value) VALUES ('directory_seeded_v1', 'true')"
      );
    }
    query("DELETE FROM medicare_admin_sessions WHERE expires_at <= ?", [Math.floor(Date.now() / 1000)]);
  })();
}

function getDirectory() {
  return {
    hospitals: query("SELECT record FROM medicare_hospitals ORDER BY id").rows.map(row => row.record),
    doctors: query("SELECT record FROM medicare_doctors ORDER BY id").rows.map(row => row.record)
  };
}

function addHospital(body) {
  const record = validateHospital(body);
  return db.transaction(() => {
    const inserted = query(
      "INSERT INTO medicare_hospitals (name, record) VALUES (?, '{}')",
      [record.name]
    );
    record.id = inserted.insertId;
    query("UPDATE medicare_hospitals SET record = ? WHERE id = ?", [JSON.stringify(record), record.id]);
    return record;
  })();
}

function updateHospital(id, body) {
  const record = validateHospital(body);
  return db.transaction(() => {
    const previousResult = query("SELECT record FROM medicare_hospitals WHERE id = ?", [id]);
    if (!previousResult.rowCount) throw new HttpError(404, "Hospital was not found.");
    const previous = previousResult.rows[0].record;
    record.id = id;
    query(
      "UPDATE medicare_hospitals SET name = ?, record = ? WHERE id = ?",
      [record.name, JSON.stringify(record), id]
    );
    if (previous.name !== record.name) {
      query(
        "UPDATE medicare_doctors SET hospital = ?, record = json_set(record, '$.hospital', ?) WHERE hospital = ?",
        [record.name, record.name, previous.name]
      );
    }
    return record;
  })();
}

function deleteHospital(id) {
  return db.transaction(() => {
    const hospital = query("SELECT name FROM medicare_hospitals WHERE id = ?", [id]);
    if (!hospital.rowCount) throw new HttpError(404, "Hospital was not found.");
    const doctors = query("SELECT 1 FROM medicare_doctors WHERE hospital = ? LIMIT 1", [hospital.rows[0].name]);
    if (doctors.rowCount) {
      throw new HttpError(409, "Reassign or remove this hospital's doctors before deleting it.");
    }
    query("DELETE FROM medicare_hospitals WHERE id = ?", [id]);
  })();
}

function addDoctor(body) {
  const record = validateDoctor(body);
  return db.transaction(() => {
    const hospital = query("SELECT 1 FROM medicare_hospitals WHERE name = ?", [record.hospital]);
    if (!hospital.rowCount) throw new HttpError(400, "Select a hospital from the directory.");
    const inserted = query(
      "INSERT INTO medicare_doctors (hospital, record) VALUES (?, '{}')",
      [record.hospital]
    );
    record.id = inserted.insertId;
    query("UPDATE medicare_doctors SET record = ? WHERE id = ?", [JSON.stringify(record), record.id]);
    return record;
  })();
}

function updateDoctor(id, body) {
  const record = validateDoctor(body);
  return db.transaction(() => {
    const hospital = query("SELECT 1 FROM medicare_hospitals WHERE name = ?", [record.hospital]);
    if (!hospital.rowCount) throw new HttpError(400, "Select a hospital from the directory.");
    const existing = query("SELECT 1 FROM medicare_doctors WHERE id = ?", [id]);
    if (!existing.rowCount) throw new HttpError(404, "Doctor was not found.");
    record.id = id;
    query(
      "UPDATE medicare_doctors SET hospital = ?, record = ? WHERE id = ?",
      [record.hospital, JSON.stringify(record), id]
    );
    return record;
  })();
}

function deleteDoctor(id) {
  const result = query("DELETE FROM medicare_doctors WHERE id = ?", [id]);
  if (!result.rowCount) throw new HttpError(404, "Doctor was not found.");
}

async function handleApi(request, response, pathname) {
  if (request.method === "GET" && pathname === "/api/directory") {
    sendJson(response, 200, await getDirectory());
    return true;
  }

  if (request.method === "GET" && pathname === "/api/auth/session") {
    const token = readSessionToken(request);
    if (!token) {
      sendJson(response, 200, { user: null });
      return true;
    }
    const session = query(
      "SELECT 1 FROM medicare_admin_sessions WHERE token_hash = ? AND expires_at > ?",
      [hashToken(token), Math.floor(Date.now() / 1000)]
    );
    sendJson(response, 200, {
      user: session.rowCount
        ? { name: "MediCare Admin", email: adminEmail, role: "admin", roleLabel: "Admin" }
        : null
    });
    return true;
  }

  if (request.method === "POST" && pathname === "/api/auth/login") {
    requireSameOrigin(request);
    const body = await readJsonBody(request);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new HttpError(400, "Login data must be an object.");
    }
    const suppliedEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const suppliedPassword = typeof body.password === "string" ? body.password : "";
    const suppliedHash = crypto.createHash("sha256").update(`${suppliedEmail}\0${suppliedPassword}`).digest();
    const expectedHash = crypto.createHash("sha256").update(`${adminEmail}\0${adminPassword}`).digest();
    if (!crypto.timingSafeEqual(suppliedHash, expectedHash)) {
      throw new HttpError(401, "Email or password is incorrect.");
    }
    const token = crypto.randomBytes(32).toString("hex");
    query(
      "INSERT INTO medicare_admin_sessions (token_hash, expires_at) VALUES (?, ?)",
      [hashToken(token), Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS]
    );
    sendJson(response, 200, {
      user: { name: "MediCare Admin", email: adminEmail, role: "admin", roleLabel: "Admin" }
    }, { "Set-Cookie": sessionCookie(token, SESSION_MAX_AGE_SECONDS) });
    return true;
  }

  if (request.method === "POST" && pathname === "/api/auth/logout") {
    requireSameOrigin(request);
    const token = readSessionToken(request);
    if (token) {
      query("DELETE FROM medicare_admin_sessions WHERE token_hash = ?", [hashToken(token)]);
    }
    sendJson(response, 200, { user: null }, { "Set-Cookie": sessionCookie("", 0) });
    return true;
  }

  const directoryMatch = pathname.match(/^\/api\/directory\/(hospitals|doctors)(?:\/(\d+))?$/);
  if (!directoryMatch) return false;
  if (!["POST", "PUT", "DELETE"].includes(request.method)) return false;
  requireSameOrigin(request);
  await requireAdmin(request);

  const kind = directoryMatch[1];
  const id = directoryMatch[2] ? Number(directoryMatch[2]) : null;
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) {
    throw new HttpError(400, "Directory record ID is invalid.");
  }
  if (request.method === "POST" && id !== null) {
    throw new HttpError(404, "Directory endpoint was not found.");
  }
  if (request.method !== "POST" && id === null) {
    throw new HttpError(404, "Directory record endpoint was not found.");
  }

  if (kind === "hospitals") {
    if (request.method === "POST") {
      sendJson(response, 201, { record: await addHospital(await readJsonBody(request)) });
    } else if (request.method === "PUT") {
      sendJson(response, 200, { record: await updateHospital(id, await readJsonBody(request)) });
    } else {
      await deleteHospital(id);
      sendJson(response, 200, { deleted: true });
    }
  } else if (request.method === "POST") {
    sendJson(response, 201, { record: await addDoctor(await readJsonBody(request)) });
  } else if (request.method === "PUT") {
    sendJson(response, 200, { record: await updateDoctor(id, await readJsonBody(request)) });
  } else {
    await deleteDoctor(id);
    sendJson(response, 200, { deleted: true });
  }
  return true;
}

function serveStatic(request, response, pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    sendJson(response, 400, { error: "Invalid URL path." });
    return;
  }
  const relativePath = decodedPath === "/" ? "index.html" : decodedPath.replace(/^[/\\]+/, "");
  const filePath = path.resolve(ROOT, relativePath);
  const relative = path.relative(ROOT, filePath);
  if (relative.startsWith("..") || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith("."))) {
    sendJson(response, 403, { error: "Forbidden." });
    return;
  }
  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      sendJson(response, 404, { error: "Not found." });
      return;
    }
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": stats.size,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    });
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    fs.createReadStream(filePath).pipe(response);
  });
}

async function start() {
  await initializeDatabase();
  const server = http.createServer(async (request, response) => {
    const requestUrl = new URL(request.url, `http://${request.headers.host || HOST}`);
    try {
      if (requestUrl.pathname.startsWith("/api/")) {
        const handled = await handleApi(request, response, requestUrl.pathname);
        if (!handled) sendJson(response, 404, { error: "API endpoint not found." });
        return;
      }
      if (request.method === "GET" || request.method === "HEAD") {
        serveStatic(request, response, requestUrl.pathname);
        return;
      }
      sendJson(response, 404, { error: "Not found." });
    } catch (error) {
      sendError(response, error);
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`MediCare is available on ${HOST}:${PORT}`);
  });
  server.on("close", () => db.close());
}

if (require.main === module) {
  start().catch(error => {
    console.error("MediCare could not start:", error.message);
    db.close();
    process.exitCode = 1;
  });
}

module.exports = { districtSlug, validateDoctor, validateHospital };
