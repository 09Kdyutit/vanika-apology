import type { Metadata, Viewport } from "next";
import "./globals.css";

const assetBase = process.env.GITHUB_PAGES === "true" ? "/vanika-apology" : "";

export const metadata: Metadata = {
  title: "Vanika",
  description:
    "A cinematic apology letter built with accountability, care, and love.",
  icons: {
    icon: [{ url: `${assetBase}/favicon.svg`, type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#050409",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
