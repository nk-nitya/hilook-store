"use client";

export default function ErrorPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="font-display text-3xl">Something went wrong</h1>
      <p className="mt-2 text-muted">Please try again. If it keeps happening, contact us.</p>
      {/* A full reload: a tab left open while the site was updated needs the new files, not just a redraw. */}
      <button onClick={() => window.location.reload()} className="btn mt-6">Try again</button>
    </div>
  );
}
