import Inbox, { type Message } from "./inbox";
import { contactEnabled } from "@/lib/callback";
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
        {messages !== undefined && <Inbox messages={messages} />}
        <Dashboard initial={initial} />
      </main>
    </div>
  );
}
