import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-display text-gradient text-8xl font-extrabold">404</p>
        <h1 className="font-display mt-4 text-2xl font-bold">Page not found</h1>
        <p className="text-muted mt-2">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 px-5 py-2.5 text-sm font-semibold text-white">Back home</Link>
      </div>
    </main>
  );
}
