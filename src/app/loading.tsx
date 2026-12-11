/** Shown while the next page loads: the HL monogram breathing in gold. */
export default function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-label="Loading">
      <span
        className="loading-mark logo-mask block h-14"
        style={{ maskImage: "url(/brand/hilook-mark.svg)", WebkitMaskImage: "url(/brand/hilook-mark.svg)", aspectRatio: "1201 / 1194" }}
      />
    </div>
  );
}
