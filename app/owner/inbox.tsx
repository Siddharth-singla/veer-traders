"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
export type Message = {
  id: number;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  message: string;
  consent_at: string;
};

function dateOf(m: Message) {
  return (
    new Date(m.consent_at).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    }) + " IST"
  );
}
export default function Inbox({ messages }: { messages: Message[] | null }) {
  const router = useRouter();
  const [removed, setRemoved] = useState<number[]>([]);
  const [busy, setBusy] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const status = useRef<HTMLParagraphElement>(null);
  const rows = messages?.filter((m) => !removed.includes(m.id));
  async function remove(m: Message) {
    if (
      busy !== null ||
      !window.confirm(
        "Permanently delete enquiry #" +
          m.id +
          " from " +
          m.name +
          " (" +
          m.phone +
          ") received " +
          dateOf(m) +
          "?\n\nThis removes only this dashboard record. The email stays in Gmail. This cannot be undone.",
      )
    )
      return;
    setBusy(m.id);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deleteEnquiry", id: m.id }),
      });
      if (res.status === 401) {
        window.location.replace("/sign-in");
        return;
      }
      if (
        res.status !== 404 &&
        (!res.ok || (await res.json()).deleted !== m.id)
      )
        throw Error();
      setRemoved((prev) => [...prev, m.id]);
      setNotice(
        res.status === 404
          ? "Enquiry already removed."
          : "Enquiry #" + m.id + " deleted. Gmail is unchanged.",
      );
      status.current?.focus();
      router.refresh();
    } catch {
      setError(
        "Could not confirm deletion of enquiry #" +
          m.id +
          ". Refresh before retrying.",
      );
    } finally {
      setBusy(null);
    }
  }
  return (
    <details className="inbox">
      <summary>Callback requests · latest 50</summary>
      <p ref={status} tabIndex={-1} role="status">
        {notice}
      </p>
      <div role="alert">{error}</div>
      {!rows
        ? "Inbox unavailable. Please refresh."
        : !rows.length
          ? "No enquiries yet."
          : rows.map((m) => (
              <section key={m.id}>
                <strong>
                  {m.name} · <a href={"tel:+91" + m.phone}>{m.phone}</a>
                </strong>
                <p>
                  {[m.email, m.city, dateOf(m)].filter(Boolean).join(" · ")}
                </p>
                <p>{m.message}</p>
                <button
                  type="button"
                  className="danger"
                  disabled={busy !== null}
                  aria-label={"Delete enquiry #" + m.id + " from " + m.name}
                  onClick={() => remove(m)}
                >
                  {busy === m.id ? "Deleting…" : "Delete enquiry"}
                </button>
              </section>
            ))}
    </details>
  );
}
