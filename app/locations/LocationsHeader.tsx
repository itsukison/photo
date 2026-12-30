export default function LocationsHeader() {
  return (
    <header className="px-4 md:px-12 max-w-[1400px] mx-auto">
      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-notion-text-muted mb-4">
        Tokyo / Locations
      </p>
      <h1 className="text-[clamp(32px,5.2vw,60px)] leading-[1.02] font-medium tracking-tight text-black max-w-3xl">
        Where we shoot in Tokyo.
      </h1>
      <p className="mt-6 max-w-2xl text-[17px] md:text-xl leading-relaxed text-notion-text-muted">
        Book Shibuya or Shinjuku online at no extra cost. For Harajuku, Asakusa, Akihabara or Ginza, ask us to confirm pricing and availability before you book.
      </p>
    </header>
  );
}
