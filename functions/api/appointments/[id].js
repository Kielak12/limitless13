export async function onRequestDelete(context) {
  const { request, params, env } = context;

  // Auth
  const auth = request.headers.get("Authorization") || "";
  if (auth !== "Basic MTIzOjEyMw==") {
    return new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Admin"' } });
  }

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

  const id = params.id;
  if (!id) return new Response("Missing id", { status: 400 });

  await env.DB.prepare("DELETE FROM appointments WHERE id = ?").bind(id).run();
  return new Response(null, { status: 204 });
}
