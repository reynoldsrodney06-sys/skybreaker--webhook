import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOSTS = new Set(["nexus-prime-kappa.vercel.app"]);

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const payload = {
    ts_utc: new Date().toISOString(),
    route: "/api/utm",
    utm_source: (sp.get("utm_source") || "").trim().toLowerCase(),
    utm_medium: (sp.get("utm_medium") || "").trim().toLowerCase(),
    utm_campaign: (sp.get("utm_campaign") || "").trim().toLowerCase(),
    utm_content: (sp.get("utm_content") || "").trim().toLowerCase(),
    utm_term: (sp.get("utm_term") || "").trim().toLowerCase(),
    target: (sp.get("target") || "").trim(),
    source_host: "vercel",
  };

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/utm_hits`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  const ingestUrl = process.env.UTM_INGEST_URL;
  if (ingestUrl) {
    await fetch(ingestUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  if (payload.target) {
    try {
      const u = new URL(payload.target);
      if ((u.protocol === "https:" || u.protocol === "http:") && ALLOWED_HOSTS.has(u.host)) {
        return NextResponse.redirect(payload.target, 302);
      }
    } catch {
      // fall through to JSON
    }
  }

  return NextResponse.json({ status: "logged", ...payload });
}
