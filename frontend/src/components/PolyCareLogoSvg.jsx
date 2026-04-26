export default function PolyCareLogoSvg({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Hexagon outline — "Poly" = polygon */}
      <path
        d="M16 3L27 9.5V22.5L16 29L5 22.5V9.5L16 3Z"
        stroke="#0B6E4F"
        strokeWidth="2"
        fill="#0B6E4F"
        fillOpacity="0.08"
        strokeLinejoin="round"
      />
      {/* Heartbeat / pulse line through center — "Care" */}
      <polyline
        points="7,16 12,16 14,11 16.5,21 19,13 21,16 25,16"
        stroke="#0B6E4F"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Small dot at peak — AI pulse */}
      <circle cx="16.5" cy="21" r="1.5" fill="#3EC9A7" />
    </svg>
  );
}
