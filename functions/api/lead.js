export async function onRequestPost({ request, env }) {
  let d;
  try { d = await request.json(); } catch { return new Response("Bad request", { status: 400 }); }
  if (!/^[0-9a-f-]{36}$/i.test(d.id || "")) return new Response("Bad request", { status: 400 });
  const db = (path, method, body, prefer) => fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: env.SUPABASE_SECRET_KEY, "Content-Type": "application/json", Prefer: prefer },
    body: JSON.stringify(body),
  });

  if (d.booked) {
    const r = await db(`leads?id=eq.${d.id}`, "PATCH", { booked: true }, "return=minimal");
    return new Response(null, { status: r.ok ? 204 : 500 });
  }
  if (d.hp) return new Response(null, { status: 204 }); // spam bot
  const t = (v) => String(v || "").trim().slice(0, 2000);
  if (!t(d.name) || !t(d.company) || !/^\S+@\S+\.\S+$/.test(t(d.email)) || !d.consent)
    return new Response("Missing fields", { status: 400 });

  const lead = { id: d.id };
  for (const k of ["name", "company", "email", "website", "industry", "size", "revenue", "challenge", "process", "tools"])
    lead[k] = t(d[k]);
  lead.priorities = (Array.isArray(d.priorities) ? d.priorities : []).slice(0, 10).map(t);

  const mail = (to, subject, text) => fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.MAIL_FROM || "Hoshloop <onboarding@resend.dev>", to, subject, text }),
  }).then((r) => r.ok).catch(() => false);

  let why = "";
  const saved = await db("leads", "POST", lead, "resolution=merge-duplicates,return=minimal")
    .then(async (r) => { if (!r.ok) why = `Supabase ${r.status}: ${await r.text()}`; return r.ok; })
    .catch((e) => { why = `Could not reach Supabase: ${e.message}`; return false; });
  let notified = false;
  if (d.first !== false) {
    const summary = Object.entries(lead).map(([k, v]) => `${k}: ${[].concat(v).join(", ")}`).join("\n");
    notified = await mail(env.TEAM_EMAIL, `New assessment: ${lead.company}`, summary);
    // Prospect email needs a verified domain in Resend (set MAIL_FROM)
    if (env.MAIL_FROM)
      await mail(lead.email, "We received your assessment",
        "Thank you for telling us about your business. If you haven't picked a consultation time yet, you can do so on our website.\n\nHoshloop");
  }
  return saved || notified ? new Response(null, { status: 204 }) : new Response(why, { status: 500 });
}
