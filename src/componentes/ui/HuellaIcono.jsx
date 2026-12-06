export default function HuellaIcono({ className = 'buscador__icono' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        <ellipse cx="20" cy="23" rx="4.8" ry="6.2" transform="rotate(-20 20 23)" />
        <ellipse cx="32" cy="18" rx="4.8" ry="6.4" />
        <ellipse cx="44" cy="23" rx="4.8" ry="6.2" transform="rotate(20 44 23)" />
        <ellipse cx="51" cy="35" rx="4.5" ry="5.7" transform="rotate(35 51 35)" />
        <path d="M32 30c-7 0-12.7 5.4-12.7 11.5 0 4.6 3.5 7.6 7.9 7.6 1.8 0 3.3-.6 4.8-.6s3 .6 4.8.6c4.4 0 7.9-3 7.9-7.6C44.7 35.4 39 30 32 30Z" />
      </g>
    </svg>
  );
}
