import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const { name, phone, email, city, message } = await request.json();

    if (!name || !phone || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // ✅ Save form submission to Supabase
    const { error } = await getSupabaseAdmin()
      .from("contact_messages")
      .insert([{ name, phone, email, city, message }]);

    if (error) {
      console.error("❌ Supabase insert error:", error.message);
      return NextResponse.json(
        { success: false, error: "Failed to save message to database" },
        { status: 500 }
      );
    }

    console.log("✅ Message saved to Supabase");

    // Email is optional: the enquiry is already saved, so a missing or failing
    // SMTP setup must not make the visitor resubmit the form.
    if (process.env.SMTP_HOST && process.env.TO_EMAILS) {
      try {
        // ✅ Email transporter (Gmail SSL)
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 465,
          secure: true,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        // ✅ Send email
        await transporter.sendMail({
          from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
          to: process.env.TO_EMAILS,
          subject: "New Enquiry from Veer Traders Website",
          html: `
            <h2>New Enquiry Received</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>City:</strong> ${city}</p>
            <p><strong>Message:</strong><br/>${message}</p>
          `,
        });

        console.log("✅ Email sent successfully");
      } catch (emailError: any) {
        console.error("❌ Enquiry saved, but email failed:", emailError.message);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("❌ Contact form failed:", error.message);
    return NextResponse.json(
      { success: false, error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
