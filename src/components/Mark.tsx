/** Brand mark: an index point with two orbits. Decorative. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="mark">
      <circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
      <circle cx="16" cy="16" r="3.4" fill="#E2AE5A" />
      <circle cx="27.2" cy="9.5" r="1.9" fill="currentColor" />
      <circle cx="10" cy="22.1" r="1.5" fill="currentColor" />
    </svg>
  );
}
