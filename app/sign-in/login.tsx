"use client";
import { Logo } from "../shop-ui";
import { useState } from "react";
import Link from "next/link";
export default function Login({
  first,
  setup,
}: {
  first: boolean;
  setup: boolean;
}) {
  const [error, setError] = useState(""),
    [busy, wait] = useState(false);
  return (
    <form
      className="login"
      method="post"
      action="/api/owner"
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget),
          value = String(fields.get("password"));
        if (setup && value !== fields.get("repeat")) {
          setError("The passwords do not match.");
          return;
        }
        wait(true);
        setError("");
        try {
          const r = await fetch("/api/owner", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              setup
                ? { action: "password", password: value }
                : { action: "login", key: value },
            ),
          });
          if (!r.ok) {
            const json = await r.json();
            setError(json.error || "Sign-in failed.");
            return;
          }
          window.location.replace(first && !setup ? "/sign-in" : "/owner");
        } catch {
          setError("Cannot connect. Check the shop server and try again.");
        } finally {
          wait(false);
        }
      }}
    >
      <Logo />
      <h1>{setup ? "Create your password" : "Sign in"}</h1>
      {setup ? (
        <p>
          Use at least 15 characters. Saving replaces the owner key and signs
          out other sessions.
        </p>
      ) : first ? (
        <p>Verify your existing owner key once to create your password.</p>
      ) : null}
      <label>
        {setup ? "New password" : first ? "Owner key" : "Password"}
        <input
          type="password"
          name="password"
          autoComplete={setup ? "new-password" : "current-password"}
          required
          minLength={setup ? 15 : 1}
          maxLength={150}
        />
      </label>
      {setup && (
        <label>
          Repeat password
          <input
            name="repeat"
            type="password"
            autoComplete="new-password"
            required
            maxLength={150}
          />
        </label>
      )}
      <button disabled={busy} className="primary">
        {busy ? "Checking…" : setup ? "Save password" : "Sign in"}
      </button>
      <p role="alert">{error}</p>
      <Link href="/products">View catalogue</Link>
    </form>
  );
}
