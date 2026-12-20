import type { ReactNode } from 'react';

interface LineRowProps {
  number: ReactNode;
  label: ReactNode;
  value: ReactNode;
}

export function LineRow({ number, label, value }: LineRowProps) {
  return (
    <div className="line-row">
      <span className="line-row__number">{number}</span>
      <span>{label}</span>
      <span className="line-row__value">{value}</span>
    </div>
  );
}
