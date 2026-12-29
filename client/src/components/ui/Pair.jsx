/** Decorative motif from the two I's in RAFIIQ: two figures standing side by side. */
export default function Pair({ className = '', colors }) {
  return (
    <svg viewBox="0 0 400 540" className={className} aria-hidden="true" preserveAspectRatio="xMidYMin meet">
      <g fill={colors[0]}>
        <circle cx="112" cy="82" r="74" />
        <rect x="38" y="176" width="148" height="460" rx="74" />
      </g>
      <g fill={colors[1]}>
        <circle cx="288" cy="150" r="74" />
        <rect x="214" y="244" width="148" height="460" rx="74" />
      </g>
    </svg>
  );
}
