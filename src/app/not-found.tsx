import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-navy-900 px-6 text-center text-white">
      <div>
        <p className="eyebrow text-white/60">404</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl">This page wandered off</h1>
        <p className="mt-4 text-white/75">It may have been moved or unpublished.</p>
        <Link href="/" className="btn mt-8 bg-white text-ink">Back to the ranch</Link>
      </div>
    </main>
  );
}
