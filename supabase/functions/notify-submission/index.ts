import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/**
 * Called by Supabase Database Webhooks on INSERT into public.recycling_spots or public.pickup_recyclers.
 *
 * Setup (summary — see README "Admin email notifications"):
 * 1. Deploy: `supabase functions deploy notify-submission`
 * 2. Secrets: RESEND_API_KEY, ADMIN_EMAILS (comma-separated), WEBHOOK_SECRET, optional RESEND_FROM, ADMIN_APP_URL
 * 3. Dashboard → Database → Webhooks: INSERT on each table → POST to
 *    https://<project-ref>.supabase.co/functions/v1/notify-submission
 *    Header: X-Webhook-Secret: <WEBHOOK_SECRET>
 */

interface DbWebhookPayload {
  type: "INSERT" | "UPDATE" | "DELETE";
  table: string;
  schema: string;
  record: Record<string, unknown>;
  old_record: Record<string, unknown> | null;
}

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-webhook-secret",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  const webhookSecret = Deno.env.get("WEBHOOK_SECRET");
  const provided =
    req.headers.get("x-webhook-secret") ??
    req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "")?.trim();
  if (webhookSecret && provided !== webhookSecret) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  let payload: DbWebhookPayload;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  if (payload.type !== "INSERT") {
    return new Response(JSON.stringify({ ok: true, skipped: "not_insert" }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  if (
    payload.table !== "recycling_spots" &&
    payload.table !== "pickup_recyclers"
  ) {
    return new Response(JSON.stringify({ ok: true, skipped: "table" }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  const resendKey = Deno.env.get("RESEND_API_KEY");
  const adminEmails = (Deno.env.get("ADMIN_EMAILS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const from =
    Deno.env.get("RESEND_FROM") ?? "RecycleMe <onboarding@resend.dev>";
  const adminAppUrl = (Deno.env.get("ADMIN_APP_URL") ?? "").replace(/\/$/, "");

  if (!resendKey || adminEmails.length === 0) {
    return new Response(
      JSON.stringify({
        error: "Missing RESEND_API_KEY or ADMIN_EMAILS",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      },
    );
  }

  const record = payload.record;
  const isSpot = payload.table === "recycling_spots";
  const name = typeof record.name === "string" ? record.name : "Unknown";
  const subject = isSpot
    ? `[RecycleMe] New spot submission: ${name}`
    : `[RecycleMe] New recycler submission: ${name}`;

  const dashboardLink = adminAppUrl
    ? `${adminAppUrl}/admin/dashboard`
    : "(set ADMIN_APP_URL in function secrets)";
  const html = `
    <h2>${isSpot ? "New recycling spot" : "New pickup recycler"} (pending approval)</h2>
    <p><strong>Name:</strong> ${escapeHtml(String(record.name ?? ""))}</p>
    ${
      isSpot && record.address
        ? `<p><strong>Address:</strong> ${escapeHtml(String(record.address))}</p>`
        : ""
    }
    ${
      !isSpot && record.phone
        ? `<p><strong>Phone:</strong> ${escapeHtml(String(record.phone))}</p>`
        : ""
    }
    ${
      record.submitted_by_email
        ? `<p><strong>Submitted by:</strong> ${escapeHtml(String(record.submitted_by_name ?? ""))} &lt;${escapeHtml(String(record.submitted_by_email))}&gt;</p>`
        : ""
    }
    <h3>Full record</h3>
    <pre style="background:#f4f4f5;padding:12px;border-radius:8px;overflow:auto;">${escapeHtml(JSON.stringify(record, null, 2))}</pre>
    <p><a href="${escapeHtml(dashboardLink)}">Open admin dashboard</a></p>
  `;

  const sendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: adminEmails,
      subject,
      html,
    }),
  });

  if (!sendRes.ok) {
    const errText = await sendRes.text();
    return new Response(JSON.stringify({ error: errText }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
});

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
