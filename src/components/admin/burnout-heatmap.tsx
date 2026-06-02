import { cn } from "@/lib/cn";

const COLORS: Record<number, string> = {
  1: "bg-mood-great",
  2: "bg-mood-good",
  3: "bg-mood-ok",
  4: "bg-mood-tired",
  5: "bg-mood-stressed",
};

export function BurnoutHeatmap({
  employeeCount, days, cells,
}: { employeeCount: number; days: string[]; cells: { row: number; col: number; stress: number }[] }) {
  const grid = new Map<string, number>();
  for (const c of cells) grid.set(`${c.row}:${c.col}`, c.stress);
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `repeat(${days.length}, 14px)` }}>
        {Array.from({ length: employeeCount }).flatMap((_, row) =>
          days.map((_, col) => {
            const stress = grid.get(`${row}:${col}`);
            return (
              <div
                key={`${row}-${col}`}
                title={stress ? `Employee #${row + 1} · ${days[col]} · ${stress}` : "no entry"}
                className={cn(
                  "h-3.5 w-3.5 rounded-sm",
                  stress ? COLORS[stress] : "bg-surface-sunken",
                )}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
