import type { Metadata, Viewport } from "next";
import { Figtree, Newsreader } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Selah: Scripture-grounded prayer",
  description: "Tell us what you want to pray about. We'll structure ten minutes of Scripture-grounded prayer for you.",
};

export const viewport: Viewport = {
  themeColor: "#f8f6ee",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${newsreader.variable} antialiased`}>
      <body>
        <Providers>
          <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col bg-bg sm:shadow-[0_0_40px_-10px_rgb(35_38_58/0.25)]">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
