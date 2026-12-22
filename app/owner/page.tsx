import {contactEnabled} from "@/lib/callback";
import { Logo } from "../shop-ui";
import { cloud, rpc } from "@/lib/remote";
import type { State } from "@/lib/owner";
import { notFound } from "next/navigation";
import Link from "next/link";
import { authorized, configured, database, read, session } from "@/lib/owner";
import Dashboard from "./panel";
import "./owner.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Veer Traders",
  robots: { index: false, follow: false },
};
export default async function Owner() {
  const hash = await session();

  if (!configured()) notFound();
  const initial = cloud()
    ? hash
      ? await rpc<State | null>("owner", { session: hash })
      : null
    : database((db) => (authorized(db, hash) ? read(db) : null));
  if (!initial) notFound();
  type Message = {
    id: number;
    name: string;
    phone: string;
    email?: string;
    city?: string;
    message: string;
    consent_at: string;
  };
  const messages =
    cloud() && contactEnabled()
      ? await rpc<Message[] | null>("inbox", { session: hash }).catch(
          () => null,
        )
      : undefined;
  return (
    <div className="site desk">
      <header>
        <div className="bar">
          <Logo />
          <Link href="/products">View catalogue ↗</Link>
        </div>
      </header>
      <main>
        {messages !== undefined && (
          <details className="inbox">
            <summary>Callback requests · latest 50</summary>
            {!messages
              ? "Inbox unavailable. Please refresh."
              : !messages.length
                ? "No enquiries yet."
                : messages.map((m) => (
                    <section key={m.id}>
                      <strong>
                        {m.name} · <a href={"tel:+91" + m.phone}>{m.phone}</a>
                      </strong>
                      <p>
                        {[
                          m.email,
                          m.city,
                          new Date(m.consent_at).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          }) + " IST",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <p>{m.message}</p>
                    </section>
                  ))}
          </details>
        )}
        <Dashboard initial={initial} />
      </main>
    </div>
  );
}
