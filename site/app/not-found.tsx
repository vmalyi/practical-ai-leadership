import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main">
      <h1>Page not found.</h1>
      <p>The page you requested does not exist.</p>
      <Link href="/">Back to the home page</Link>
    </main>
  );
}
