import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <main id="main">
        <h1>Page not found.</h1>
        <p>The page you requested does not exist.</p>
        <Link href="/">Back to the home page</Link>
      </main>
    </>
  );
}
