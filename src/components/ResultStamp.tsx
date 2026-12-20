const STAMP_CLASS = { pass: 'stamp--pass', fail: 'stamp--fail', note: 'stamp--note' } as const;

interface ResultStampProps {
  tone: keyof typeof STAMP_CLASS;
  /** The stamped word, for example "PASSES". */
  word: string;
  /** A decorative mark before the word. Hidden from assistive technology. */
  icon?: string;
  /** The margin in words, shown under the stamp. */
  margin?: string;
}

export function ResultStamp({ tone, word, icon, margin }: ResultStampProps) {
  return (
    <div role="status" className={`stamp ${STAMP_CLASS[tone]}`}>
      {icon && (
        <span aria-hidden="true" className="stamp__icon">
          {icon}
        </span>
      )}
      {word}
      {margin && <span className="stamp__margin">{margin}</span>}
    </div>
  );
}
