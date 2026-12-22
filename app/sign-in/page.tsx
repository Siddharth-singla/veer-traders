import { cloud, validSession } from "@/lib/remote";
import { notFound, redirect } from "next/navigation";
import { authorized, configured, database, session } from "@/lib/owner";
import { credential, needsPassword } from "@/lib/password";
import Login from "./login";
import "../owner/owner.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Sign in | Veer Traders",
  robots: { index: false, follow: false },
};
export default async function SignIn() {
  if (!configured()) notFound();
  const hash = await session();
  const { authenticated, first } = cloud()
    ? { authenticated: await validSession(hash), first: false }
    : database((db) => ({
        authenticated: authorized(db, hash),
        first: needsPassword(credential(db)),
      }));
  if (authenticated && !first) redirect("/owner");
  return (
    <div className="site desk">
      <main>
        <Login first={first} setup={authenticated} />
      </main>
    </div>
  );
}
