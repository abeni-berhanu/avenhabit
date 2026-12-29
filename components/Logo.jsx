export default function Logo({ size = 28 }) {
  return (
    <svg className="logo-mark" viewBox="0 0 32 32" style={{ width: size, height: size, fill: 'none', stroke: '#fff', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' }} aria-hidden="true">
      <path d="M5 28 16 4l11 24" />
      <path d="m10 19 5 5 8-9" stroke="#108981" />
    </svg>
  );
}
