/* eslint-disable @next/next/no-img-element -- plain <img> keeps image costs at zero on Vercel's free plan */
export function ProductImage({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  if (!src) {
    return <div className={`flex items-center justify-center bg-stone-100 text-xs text-muted ${className}`}>No photo</div>;
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`object-cover ${src.startsWith("/catalogue/") ? "illustration" : ""} ${className}`}
    />
  );
}
