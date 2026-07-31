import { getBusinessLines } from "@/lib/business-lines-store";
import { getGroupSettings } from "@/lib/group-settings-store";
import { getLayoutSettings } from "@/lib/layout-settings-store";
import { gridDimensions } from "@/lib/grid-dimensions";
import { Wordmark } from "@/components/layout/Wordmark";
import { HubTutorialHint } from "@/components/HubTutorialHint";

// Business lines, the group logo and the grid layout are admin-editable at
// runtime (see /admin), so this page can't be statically cached at build
// time.
export const dynamic = "force-dynamic";

export default async function HubPage() {
  const [lines, { logoUrl }, { gridLayout }] = await Promise.all([
    getBusinessLines(),
    getGroupSettings(),
    getLayoutSettings(),
  ]);
  const { columns, rows } = gridDimensions(lines.length, gridLayout);

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center justify-center border-b border-line bg-white px-6 sm:h-20 sm:px-8">
        <Wordmark logoUrl={logoUrl} />
      </header>

      <main
        className="grid flex-1 gap-px overflow-hidden bg-line"
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {lines.map((line) => {
          const expandedImage = line.backgroundMode === "image" && line.logoUrl;

          return (
            <a
              key={line.id}
              href={line.url}
              aria-label={line.name}
              className="flex items-center justify-center overflow-hidden transition-opacity hover:opacity-90"
              style={
                expandedImage
                  ? {
                      backgroundColor: line.color,
                      backgroundImage: `url(${line.logoUrl})`,
                      // "fit on frame width", centered: full tile width,
                      // height scales to match — any leftover space above
                      // or below is the plain backgroundColor showing
                      // through, matched to the logo's own background.
                      backgroundSize: "100% auto",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "center",
                    }
                  : { backgroundColor: line.color }
              }
            >
              {!expandedImage && line.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={line.logoUrl}
                  alt={line.name}
                  className="max-h-20 w-auto px-6 sm:max-h-28"
                />
              )}
            </a>
          );
        })}
      </main>

      <HubTutorialHint />
    </div>
  );
}
