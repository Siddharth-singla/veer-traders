import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const { name, phone, email, city, message } = await request.json();

    if (!name || !phone || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    console.log("=== ENV CHECK START ===");
    console.log("SMTP_USER:", process.env.SMTP_USER ? "✅" : "❌");
    console.log("SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log(
      "SUPABASE_SERVICE_ROLE_KEY:",
      process.env.SUPABASE_SERVICE_ROLE_KEY ? "✅ Loaded" : "❌ Missing"
    );
    console.log("=== ENV CHECK END ===");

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

    // ✅ Save form submission to Supabase
    const { data, error } = await supabaseAdmin
      .from("contact_messages")
      .insert([{ name, phone, email, city, message }]);

    if (error) {
      console.error("❌ Supabase insert error:", error.message);
      return NextResponse.json(
        { success: false, error: "Failed to save message to database" },
        { status: 500 }
      );
    }

    console.log("✅ Message saved to Supabase:", data);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("❌ Contact form failed:", error.message);
    return NextResponse.json(
      { success: false, error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
