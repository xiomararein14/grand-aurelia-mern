function BrandMark({ className = "brand__mark" }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 4 C25.5 12 28 16.5 36 18 C28 19.5 25.5 24 24 32 C22.5 24 20 19.5 12 18 C20 16.5 22.5 12 24 4 Z" />
      <path d="M24 32 C24.8 36 26.2 38.2 30 39.2 C26.2 40.2 24.8 42.4 24 46.4 C23.2 42.4 21.8 40.2 18 39.2 C21.8 38.2 23.2 36 24 32 Z" />
    </svg>
  );
}

export default BrandMark;