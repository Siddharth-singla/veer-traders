import { cloud, rpc } from "@/lib/remote";
import { database, read, authorized, session, configured } from "@/lib/owner";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const hash = await session();
  if (!/^[a-f0-9-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  const remote = cloud()
    ? await rpc<string | null>("image", { session: hash, id })
    : null;
  const bytes = cloud()
    ? remote
      ? Buffer.from(remote, "base64")
      : null
    : configured() &&
      database((db) => {
        const s = read(db),
          p = s.items.find((p) => p.id === id);
        if (
          !p ||
          (!(
            p.visible && s.brands.some((b) => b.id === p.brandId && b.visible)
          ) &&
            !authorized(db, hash))
        )
          return;
        return db.prepare("SELECT bytes FROM pictures WHERE id=?").get(id)
          ?.bytes as Uint8Array | undefined;
      });
  return bytes
    ? new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
        },
      })
    : new Response(null, { status: 404 });
}
