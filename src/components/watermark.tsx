/**
 * Repeating "ET-Store" mark laid over product media, so screenshots and screen
 * recordings always carry the store's name. It can't be clicked or selected.
 * White text with a dark outline stays visible on both light and dark artwork.
 */
const svg = (w: number, h: number, size: number) =>
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><text x="${w / 2}" y="${h / 2 + size / 3}" text-anchor="middle" transform="rotate(-24 ${w / 2} ${h / 2})" font-family="Arial, sans-serif" font-size="${size}" font-weight="700" fill="white" fill-opacity="0.38" stroke="black" stroke-opacity="0.22" stroke-width="0.7">ET-Store</text></svg>`,
  );

const TILES = {
  /** Small thumbnails (cart, checkout, account). */
  xs: svg(64, 40, 9),
  /** Product cards and related items. */
  sm: svg(120, 76, 14),
  /** Large product image / video. */
  md: svg(190, 120, 20),
};

export function Watermark({ size = "md" }: { size?: keyof typeof TILES }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] select-none"
      style={{ backgroundImage: `url("data:image/svg+xml,${TILES[size]}")`, backgroundRepeat: "repeat", backgroundPosition: "center" }}
    />
  );
}
