import { NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string
)

// Emails where you want to receive inquiries
const ADMIN_EMAILS = ["vtraders.morinda@gmail.com", "mukul_mrd@yahoo.com"]

export async function POST(req: Request) {
  try {
    const { name, phone, email, city, message } = await req.json()

    if (!name || !phone || !message) {
      return NextResponse.json({ success: false, error: "Missing required fields." }, { status: 400 })
    }

    // 1️⃣ Save to Supabase
    const { data, error } = await supabase
      .from("contact_messages")
      .insert([{ name, phone, email: email || null, city: city || null, message }])

    if (error) {
      console.error("Supabase Insert Error:", error)
      return NextResponse.json({ success: false, error: "Database insert failed." }, { status: 500 })
    }

    // 2️⃣ Send Email using Nodemailer (Gmail SMTP)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER, // your gmail
        pass: process.env.GMAIL_APP_PASSWORD, // app password
      },
    })

    await transporter.sendMail({
      from: `"Website Contact" <${process.env.GMAIL_USER}>`,
      to: ADMIN_EMAILS,
      subject: `New Inquiry from ${name}`,
      html: `
        <h2>New Customer Inquiry</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Email:</strong> ${email || "-"}</p>
        <p><strong>City:</strong> ${city || "-"}</p>
        <p><strong>Message:</strong><br/>${message}</p>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("Error in /api/contact:", err)
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 })
  }
}
