export default function Avatar({ src, name, size = 88, className = '' }) {
  const initials = (name || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  return src ? (
    <img className={`avatar ${className}`} src={src} alt="" width={size} height={size} style={{ width: size, height: size }} />
  ) : (
    <div className={`avatar avatar-initials ${className}`} style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {initials}
    </div>
  );
}
