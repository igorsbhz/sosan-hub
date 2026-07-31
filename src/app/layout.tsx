import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { getGroupSettings } from "@/lib/group-settings-store";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// The favicon is the admin-editable group logo (/admin/marca), so metadata
// is generated per request instead of being a static export.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { logoUrl } = await getGroupSettings();
  return {
    title: "Sosan | Escolha sua linha de negócio",
    description: "Portal do Grupo Sosan. Escolha entre as linhas de negócio do grupo.",
    icons: logoUrl ? { icon: logoUrl } : undefined,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-paper text-ink">{children}</body>
    </html>
  );
}
