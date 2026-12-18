import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Engagement Memories | A Luxury 3D Keepsake Film & Gallery",
  description:
    "An interactive 3D engagement ceremony experience featuring curated photography collections, a 3D virtual cinema film, love story timeline, and cinematic slideshow.",
  keywords: [
    "engagement memories",
    "luxury engagement film",
    "3D wedding gallery",
    "engagement ceremony",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Great+Vibes&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full bg-[#0a0809] text-[#faf7f2] selection:bg-[#d4af37]/30">
        {children}
      </body>
    </html>
  );
}
