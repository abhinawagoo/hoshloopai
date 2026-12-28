export async function onRequestGet({ request, env }) {
  const given = request.headers.get("x-admin-password");
  if (!env.ADMIN_PASSWORD)
    return new Response("ADMIN_PASSWORD is not set in Cloudflare", { status: 401 });
  if (decodeURIComponent(given || "").trim() !== env.ADMIN_PASSWORD.trim())
    return new Response("Wrong password", { status: 401 });
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/leads?select=*&order=created_at.desc&limit=500`, {
    headers: { apikey: env.SUPABASE_SECRET_KEY },
  });
  if (!r.ok) return new Response(`Supabase ${r.status}: ${await r.text()}`, { status: 500 });
  return new Response(r.body, { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
