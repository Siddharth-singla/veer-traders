"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>We couldn’t load this page</h1>
      <button onClick={reset}>Try again</button>{" "}
      <a href="tel:+919888021903">Call the shop</a>
    </main>
  );
}
