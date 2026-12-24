"use client";
import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const SIZE = 400;

/** Crops the picked photo to a square and shrinks it to a small WebP, so it loads fast. */
async function toSquareWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not read that photo"))), "image/webp", 0.85),
  );
}

export function AvatarPicker({ userId, initialUrl, initials }: { userId: string; initialUrl: string; initials: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function onPick(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) return setError("Please choose a photo.");
    if (file.size > 15 * 1024 * 1024) return setError("That photo is too large. Please choose one under 15 MB.");
    setBusy(true);
    try {
      const blob = await toSquareWebp(file);
      const supabase = createClient();
      // Always the same name: each person can keep only one photo.
      const path = `${userId}/avatar.webp`;
      const { error: upErr } = await supabase.storage.from("avatars").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      // Tidy up older photos in this person's folder. Best effort.
      const { data: old } = await supabase.storage.from("avatars").list(userId);
      const stale = (old ?? []).map((o) => `${userId}/${o.name}`).filter((p) => p !== path);
      if (stale.length) await supabase.storage.from("avatars").remove(stale);
      setUrl(`${data.publicUrl}?v=${Date.now()}`);
    } catch (e) {
      console.error(e);
      setError("Could not upload the photo. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <input type="hidden" name="avatarUrl" value={url} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="group relative h-32 w-32 overflow-hidden rounded-full border-4 border-white bg-brand-100 shadow-[0_18px_40px_-20px_rgba(74,28,39,0.7)] ring-1 ring-sand"
        aria-label="Change profile photo"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- plain img keeps image costs at zero
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center font-display text-4xl text-brand-700">{initials}</span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-brand-900/70 py-1.5 text-xs font-semibold text-cream opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          {busy ? "Uploading..." : "Change"}
        </span>
        {busy && <span className="absolute inset-0 animate-pulse bg-white/40" />}
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      <div className="flex gap-3 text-sm">
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="link-draw pb-0.5 font-semibold text-brand-700">
          {url ? "Change photo" : "Add a photo"}
        </button>
        {url && (
          <button type="button" onClick={() => setUrl("")} disabled={busy} className="link-draw pb-0.5 text-muted">
            Remove
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
