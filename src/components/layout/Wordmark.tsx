export function Wordmark({
  name = "Sosan",
  logoUrl,
}: {
  name?: string;
  logoUrl?: string | null;
}) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt={name} className="h-8 w-auto sm:h-10" />;
  }

  return (
    <span className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-sm font-extrabold text-accent">
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="text-lg font-extrabold tracking-tight text-ink">{name}</span>
    </span>
  );
}
