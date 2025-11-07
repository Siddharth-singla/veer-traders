import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

export async function POST(request: Request) {
  try {
    const { name, phone, email, city, message } = await request.json()

    // ✅ Validate fields
    if (!name || !phone || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      )
    }
// 🔍 TEMPORARY DEBUG: Check if environment variables load on Vercel
console.log("=== ENV CHECK START ===");
console.log("SMTP_HOST:", process.env.SMTP_HOST);
console.log("SMTP_PORT:", process.env.SMTP_PORT);
console.log("SMTP_USER:", process.env.SMTP_USER ? "✅ Loaded" : "❌ Missing");
console.log("SMTP_PASS:", process.env.SMTP_PASS ? `✅ Loaded (${process.env.SMTP_PASS.length} chars)` : "❌ Missing");
console.log("FROM_EMAIL:", process.env.FROM_EMAIL);
console.log("TO_EMAILS:", process.env.TO_EMAILS);
console.log("=== ENV CHECK END ===");

    // ✅ Create a transporter for Gmail (Vercel-optimized)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false, // must be false for port 587 on Vercel
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false, // helps bypass Gmail/Vercel TLS issues
      },
    })

    // ✅ Send the email
    await transporter.sendMail({
      from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
      to: process.env.TO_EMAILS,
      subject: "New Enquiry from Veer Traders Website",
      text: `
Name: ${name}
Phone: ${phone}
Email: ${email}
City: ${city}
Message: ${message}
      `,
      html: `
        <h2>New Enquiry Received</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>City:</strong> ${city}</p>
        <p><strong>Message:</strong><br/>${message}</p>
      `,
    })

    console.log("✅ Email sent successfully")
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("❌ Email sending failed:", error.message)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to send email" },
      { status: 500 }
    )
  }
}
