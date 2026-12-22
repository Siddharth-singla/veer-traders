import { cloud, rpc } from "@/lib/remote";
import { configured, database } from "@/lib/owner";
export const dynamic = "force-dynamic";
export async function GET() {
  const version = cloud()
    ? await rpc<number>("version").catch(() => null)
    : configured()
      ? database(
          (db) =>
            db.prepare("SELECT version FROM catalogue WHERE id=1").get()
              ?.version,
        )
      : 0;
  return Response.json(version, { headers: { "Cache-Control": "no-store" } });
}
