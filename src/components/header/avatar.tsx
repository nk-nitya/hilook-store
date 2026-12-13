/** Round profile photo, or the first letter of the name when there is no photo. */
export function Avatar({ url, name, size = "md" }: { url: string | null; name: string; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-7 w-7 text-xs" : "h-10 w-10 text-base";
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 font-semibold text-brand-700 ring-1 ring-sand ${box}`}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- plain img keeps image costs at zero
        <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (
        name[0]?.toUpperCase()
      )}
    </span>
  );
}
