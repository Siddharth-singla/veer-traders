import {contactEnabled} from "@/lib/callback";
import { rpc } from "@/lib/remote";
import { z } from "zod";
import nodemailer from "nodemailer";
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
  if (req.headers.get("origin") !== e.SITE_URL) return error(403);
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
    if (
      e.STAFF_NOTIFY === "yes" &&
      e.SMTP_HOST &&
      e.SMTP_USER &&
      e.SMTP_PASS &&
      e.FROM_EMAIL &&
      e.TO_EMAILS
    ) {
      try {
        await nodemailer
          .createTransport({
            host: e.SMTP_HOST,
            port: Number(e.SMTP_PORT) || 465,
            secure: true,
            auth: { user: e.SMTP_USER, pass: e.SMTP_PASS },
            connectionTimeout: 4000,
            socketTimeout: 5000,
          })
          .sendMail({
            from: {
              name: e.FROM_NAME || "Veer Traders",
              address: e.FROM_EMAIL,
            },
            to: e.TO_EMAILS,
            subject: "New callback request",
            text: "Review the enquiry in your Veer Traders owner dashboard.",
          });
      } catch {
        console.warn("Staff notification unavailable");
      }
    }
    return Response.json({ success: true });
  } catch (err) {
    return error(err instanceof SyntaxError ? 400 : 503);
  }
}
