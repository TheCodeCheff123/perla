// The Perla mark, side-on: two ribbed shells hinged on the left with a pearl in the gap.
// `--open` (0 to 1) parts the shells; the pearl leans by `--lx` and `--ly`.
// The same shape is modelled in 3D in studio/scene.html.
const CX = 60, CY = 62, HINGE = 8, LOBES = 6;
const point = (k: number, rx: number, ry: number) => {
  const a = Math.PI * (1 - k / LOBES);
  return [CX + Math.cos(a) * rx, CY - Math.sin(a) * ry];
};
// A negative `ry` draws the lower shell.
const shell = (ry: number) => {
  const p = Array.from({ length: LOBES + 1 }, (_, k) => point(k, 52, ry));
  return `M${p[0].map((n) => n.toFixed(2)).join(" ")}${p.slice(1).map(([x, y], i) => {
    const r = Math.hypot(x - p[i][0], y - p[i][1]) * 0.62;
    return `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${ry > 0 ? 1 : 0} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join("")}Z`;
};
const ribs = (ry: number) =>
  Array.from({ length: LOBES - 2 }, (_, i) => { const [x, y] = point(i + 2, 49, ry * 0.94); return `M${HINGE + 8} ${CY - ry * 0.1}L${x.toFixed(2)} ${y.toFixed(2)}`; }).join("");

export function Clam({ className = "", ribs: lined = false }: { className?: string; ribs?: boolean }) {
  return (
    <svg viewBox="0 -8 120 108" className={`clam ${className}`} aria-hidden="true">
      <circle className="clam-pearl" cx="84" cy="51" r="14" />
      <g className="clam-low"><path d={shell(-30)} fill="currentColor" />{lined && <path d={ribs(-30)} className="clam-rib" />}</g>
      <g className="clam-top"><path d={shell(42)} fill="currentColor" />{lined && <path d={ribs(42)} className="clam-rib" />}</g>
    </svg>
  );
}
