// An owl, Athena's symbol, with clocks for eyes
export default function Logo() {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true">
      <path d="M3 3.2c0-1.4 1.5-2.2 2.7-1.5L10 4.3a14 14 0 0 1 10 0l4.3-2.6C25.5 1 27 1.8 27 3.2V17a12 12 0 0 1-24 0Z" fill="var(--cobalt)" />
      <g fill="#fff">
        <circle cx="9.7" cy="13.5" r="5" />
        <circle cx="20.3" cy="13.5" r="5" />
        <path d="M13 19.5h4l-2 3.6Z" stroke="#fff" strokeLinejoin="round" />
      </g>
      <path
        d="M9.7 10.7v2.8H12M20.3 10.7v2.8h2.3"
        fill="none"
        stroke="var(--cobalt)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
