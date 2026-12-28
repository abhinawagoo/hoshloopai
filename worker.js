import { onRequestPost } from "./functions/api/lead.js";
import { onRequestGet } from "./functions/api/leads.js";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/lead" && request.method === "POST") return onRequestPost({ request, env });
    if (pathname === "/api/leads" && request.method === "GET") return onRequestGet({ request, env });
    return env.ASSETS.fetch(request);
  },
};
