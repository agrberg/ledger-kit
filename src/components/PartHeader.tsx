interface PartHeaderProps {
  /** The part's label, for example "I" or "II". */
  part: string;
  title: string;
}

export function PartHeader({ part, title }: PartHeaderProps) {
  return (
    <header className="part-header">
      <span className="part-header__label">Part {part}</span>
      <h2 className="part-header__title">{title}</h2>
    </header>
  );
}
