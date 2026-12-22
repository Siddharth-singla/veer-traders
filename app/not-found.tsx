import Link from "next/link";
export default function Missing() {
  return (
    <main>
      <h1>Page not found</h1>
      <Link href="/products">Browse appliances</Link>
    </main>
  );
}
