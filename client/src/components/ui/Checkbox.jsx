export default function Checkbox({ checked, onChange, label, disabled }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 justify-self-start text-sm font-semibold has-disabled:opacity-55">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="size-3.5 cursor-pointer accent-crimson"
      />
      {label}
    </label>
  );
}
