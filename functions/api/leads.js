export async function onRequestGet({ request, env }) {
  const given = request.headers.get("x-admin-password");
  if (!env.ADMIN_PASSWORD || given !== encodeURIComponent(env.ADMIN_PASSWORD))
    return new Response("Wrong password", { status: 401 });
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/leads?select=*&order=created_at.desc&limit=500`, {
    headers: { apikey: env.SUPABASE_SECRET_KEY },
  });
  if (!r.ok) return new Response("Database error", { status: 500 });
  return new Response(r.body, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
