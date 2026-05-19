export function AmountChip({
  amount,
  selected,
  onClick,
}: {
  amount: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-14 h-14 rounded-full border-brutal border-ink font-display text-lg brutal-btn flex items-center justify-center ${
        selected ? "bg-pop-yellow scale-105" : "bg-white"
      }`}
    >
      ${amount}
    </button>
  );
}
