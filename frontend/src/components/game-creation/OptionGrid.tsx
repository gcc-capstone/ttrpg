type OptionGridProps = {
  options: (string | number)[];
  selected: string | number;
  onSelect: (value: string | number) => void;
};

export default function OptionGrid({
  options,
  selected,
  onSelect,
}: OptionGridProps) {
  return (
    <div className="option-grid">
      {options.map((option) => (
        <button
          key={option}
          className={`option-box ${
            selected === option ? "selected" : ""
          }`}
          onClick={() => onSelect(option)}
          type="button"
        >
          {option}
        </button>
      ))}
    </div>
  );
}