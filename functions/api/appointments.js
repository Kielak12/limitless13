export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  // Ensure table exists
  await env.DB.exec(`
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT,
      created_at TEXT NOT NULL
    );
  `);

  if (method === "POST") {
    let payload;
    const ct = request.headers.get("content-type") || "";
    try {
      if (ct.includes("application/json")) {
        payload = await request.json();
      } else if (ct.includes("application/x-www-form-urlencoded") || ct.includes("multipart/form-data")) {
        const fd = await request.formData();
        payload = Object.fromEntries(fd.entries());
      } else {
        payload = await request.json().catch(() => ({}));
      }
    } catch (e) {
      return new Response("Invalid body", { status: 400 });
    }
    const full_name = String(payload.full_name || "").trim();
    const email = String(payload.email || "").trim();
    const date = String(payload.date || "").trim();
    const time = payload.time ? String(payload.time).trim() : null;

    if (!full_name || !email || !date) {
      return new Response("Wymagane pola: full_name, email, date", { status: 400 });
    }

    const id = crypto.randomUUID();
    const created_at = new Date().toISOString();

    await env.DB
      .prepare("INSERT INTO appointments (id, full_name, email, date, time, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
      .bind(id, full_name, email, date, time, created_at)
      .run();

    return new Response(JSON.stringify({ id, ok: true }), {
      headers: { "Content-Type": "application/json" },
      status: 201,
    });
  }

  if (method === "GET") {
    // Admin-only list
    const auth = request.headers.get("Authorization") || "";
    if (auth !== "Basic MTIzOjEyMw==") {
      return new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Admin"' } });
    }
    const { results } = await env.DB.prepare(
      "SELECT id, full_name, email, date, time, created_at FROM appointments ORDER BY datetime(created_at) DESC"
    ).all();
    return new Response(JSON.stringify(results), { headers: { "Content-Type": "application/json" } });
  }

  return new Response("Method Not Allowed", { status: 405 });
}
