// Decorative full-viewport background art that stays fixed behind page content.
export default function Backdrop({ src, wash = "rgba(244,246,249,0.55)", className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 -z-10 bg-cover bg-center ${className}`}
      style={{ backgroundImage: `linear-gradient(${wash}, ${wash}), url(${src})` }}
    />
  );
}
