"use client";
import { useState } from "react";
export default function Callback() {
  const [status, set] = useState("");
  return (
    <form
      className="callback"
      method="post"
      action="/api/contact"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        set("Saving…");
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(f))),
          });
          if (res.status === 429) {
            set("Too many requests. Please call the shop.");
            return;
          }
          if (!res.ok) throw Error();
          set("Your enquiry was saved.");
          f.reset();
        } catch {
          set("Could not save your enquiry. Please call the shop.");
        }
      }}
    >
      <h2>Request a call</h2>
      <label>
        Name
        <input required name="name" maxLength={80} />
      </label>
      <label>
        Indian mobile number
        <input required type="tel" pattern="[6-9][0-9]{9}" name="phone" />
      </label>
      <label>
        Email (optional)
        <input name="email" type="email" maxLength={254} autoComplete="email" />
      </label>
      <label>
        City (optional)
        <input name="city" maxLength={80} autoComplete="address-level2" />
      </label>
      <label>
        Question
        <textarea name="message" required maxLength={800} />
      </label>
      <label>
        <input required type="checkbox" name="consent" /> Veer Traders may save
        my details, email them to the shop and call me about this enquiry.
      </label>
      <button className="primary" disabled={status === "Saving…"}>
        Request a call
      </button>
      <p role="status">{status}</p>
    </form>
  );
}
