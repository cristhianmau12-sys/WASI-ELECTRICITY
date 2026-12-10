/** Degradado entre una sección oscura y una clara para que el color no salte. */
export function Seam({ from, to }: { from: "ink" | "paper"; to: "ink" | "paper" }) {
  const c = { ink: "#0a0c0f", paper: "#faf7f2" };
  return (
    <div
      aria-hidden="true"
      className="h-[22vh] min-h-32"
      style={{ background: `linear-gradient(180deg, ${c[from]} 0%, ${c[from]} 8%, ${c[to]} 92%)` }}
    />
  );
}
