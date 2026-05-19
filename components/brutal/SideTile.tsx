export function SideTile({
  label,
  side,
  selected,
  onClick,
}: {
  label: string;
  side: "yes" | "no";
  selected: boolean;
  onClick: () => void;
}) {
  const bg = side === "yes" ? "bg-pop-lime" : "bg-pop-pink";
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 brutal-btn font-display text-xl py-5 ${
        selected ? `${bg} ring-2 ring-ink` : "bg-white"
      }`}
    >
      {label}
    </button>
  );
}
