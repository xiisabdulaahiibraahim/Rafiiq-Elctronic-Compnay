/** The uploaded logo, or the name set in type until there is one. */
export default function Brand({ brand, className = '', size = 'h-11' }) {
  const showName = !brand.logoUrl || brand.showName;
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {brand.logoUrl && (
        <img
          src={brand.logoUrl}
          alt={showName ? '' : brand.siteName}
          className={`${size} w-auto max-w-44 object-contain`}
        />
      )}
      {showName && <span className="text-[1.05rem] font-extrabold">{brand.siteName}</span>}
    </span>
  );
}
