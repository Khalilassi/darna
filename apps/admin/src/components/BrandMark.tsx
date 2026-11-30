import { logo } from "@darna/design-tokens";

/** Darna mark as inline SVG, drawn from the shared logo geometry (identical to the app icon). */
export function BrandMark({
  size = 36,
  title,
}: {
  size?: number;
  title?: string;
}) {
  const { arch, leaves, threshold, tile } = logo;
  const r = arch.width / 2;
  const top = arch.y + r;
  const bottom = arch.y + arch.height;
  const lx = leaves.left.x + leaves.left.width;
  const rx = leaves.right.x;
  // Leaf tops follow the arch circle: y = cy - sqrt(r^2 - (x - cx)^2).
  const cx = arch.x + r;
  const yAt = (x: number) => top - Math.sqrt(r * r - (x - cx) * (x - cx));
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${logo.viewBox} ${logo.viewBox}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect
        width={logo.viewBox}
        height={logo.viewBox}
        rx={tile.radius}
        fill={tile.color}
      />
      <path
        d={`M${arch.x} ${bottom}V${top}a${r} ${r} 0 0 1 ${arch.width} 0v${arch.height - r}z`}
        fill={arch.color}
      />
      <path
        d={`M${arch.x} ${bottom}V${top}A${r} ${r} 0 0 1 ${lx} ${yAt(lx).toFixed(3)}V${bottom}z`}
        fill={leaves.color}
      />
      <path
        d={`M${rx} ${yAt(rx).toFixed(3)}A${r} ${r} 0 0 1 ${arch.x + arch.width} ${top}V${bottom}H${rx}z`}
        fill={leaves.color}
      />
      <rect
        x={threshold.x}
        y={threshold.y}
        width={threshold.width}
        height={threshold.height}
        rx={threshold.radius}
        fill={threshold.color}
      />
    </svg>
  );
}
