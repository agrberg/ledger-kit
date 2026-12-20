interface CopyButtonProps {
  label: string;
  copied: boolean;
  onClick: () => void;
}

/** The hidden copy of the idle label keeps the button as wide as it started, so Copied does not shift its neighbors. */
export function CopyButton({ label, copied, onClick }: CopyButtonProps) {
  return (
    <button type="button" className="button button--copy" data-copied={copied || undefined} onClick={onClick}>
      <span aria-hidden="true" className="button__sizer">
        {label}
      </span>
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
