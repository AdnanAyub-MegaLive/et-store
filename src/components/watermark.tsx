/**
 * Faint, repeating "ET-Store" mark laid over product media, so screenshots and
 * screen recordings always carry the store's name. It can't be clicked or selected.
 */
const tile = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="140"><text x="110" y="78" text-anchor="middle" transform="rotate(-24 110 70)" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="white" fill-opacity="0.22" stroke="black" stroke-opacity="0.12" stroke-width="0.6">ET-Store</text></svg>`,
);

export function Watermark() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] select-none"
      style={{ backgroundImage: `url("data:image/svg+xml,${tile}")`, backgroundRepeat: "repeat" }}
    />
  );
}
