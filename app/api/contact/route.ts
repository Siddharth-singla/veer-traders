import { trustedSite } from "@/lib/site-hosts";
import { contactEnabled } from "@/lib/callback";
import { rpc } from "@/lib/remote";
import { z } from "zod";
import { staffTransport } from "@/lib/staff-mail";
const fields = z.strictObject({
  name: z.string().trim().min(1).max(80),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  message: z.string().trim().min(1).max(800),
  email: z.union([z.email().max(254), z.literal("")]).optional(),
  city: z.string().trim().max(80).optional(),
  consent: z.literal("on"),
});
const error = (status: number) => Response.json({ success: false }, { status });
export async function POST(req: Request) {
  const e = process.env;
  if (
    !contactEnabled() ||
    !e.SITE_URL?.startsWith("https://") ||
    !e.SUPABASE_URL?.match(/^https:\/\/[a-z0-9-]+\.supabase\.co$/) ||
    !e.VEER_SERVER_KEY ||
    !e.VEER_PUBLISHABLE_KEY
  )
    return error(503);
  const expected = e.EDGE_WORKER === "1" ? new URL(req.url).origin : e.SITE_URL;
  if (!trustedSite(expected) || req.headers.get("origin") !== expected)
    return error(403);
  if (req.headers.get("content-type") !== "application/json" || !req.body)
    return error(415);
  try {
    const reader = req.body.getReader();
    let bytes = 0;
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 4096) {
        await reader.cancel();
        return error(413);
      }
      chunks.push(value);
    }
    const result = fields.safeParse(
      JSON.parse(Buffer.concat(chunks).toString()),
    );
    if (!result.success) return error(400);
    const saved = await rpc<boolean>("contact", result.data);
    if (saved !== true) return error(saved === false ? 429 : 503);
    let notified = false;
    if (
      e.STAFF_NOTIFY === "yes" &&
      e.SMTP_HOST &&
      e.SMTP_USER &&
      e.SMTP_PASS &&
      e.FROM_EMAIL &&
      e.TO_EMAILS &&
      z.email().safeParse(e.TO_EMAILS).success
    ) {
      try {
        const { name, phone, email, city, message } = result.data;
        const receipt = await staffTransport().sendMail({
          from: {
            name: e.FROM_NAME || "Veer Traders",
            address: e.FROM_EMAIL,
          },
          to: { name: "Veer Traders", address: e.TO_EMAILS },
          subject: "Veer Traders | Website callback request",
          text: [
            "A visitor requested a call from Veer Traders.",
            "",
            "Name: " + name,
            "Phone: +91 " + phone,
            email && "Email: " + email,
            city && "City: " + city,
            "",
            "Customer message",
            message,
          ]
            .filter((line) => line !== undefined)
            .join("\n"),
        });
        notified = receipt.accepted.length === 1;
      } catch (failure) {
        const code = (failure as { code?: string } | null)?.code;
        console.warn(
          "Staff notification unavailable",
          code &&
            [
              "EAUTH",
              "ESOCKET",
              "EDNS",
              "ETIMEDOUT",
              "ECONNECTION",
              "EENVELOPE",
              "EMESSAGE",
            ].includes(code)
            ? code
            : "SMTP_ERROR",
        );
      }
    }
    return Response.json({ success: true, notified });
  } catch (err) {
    return error(err instanceof SyntaxError ? 400 : 503);
  }
}
