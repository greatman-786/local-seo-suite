import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Local SEO Suite — AI Local SEO Tool for Google Business Profile & Rankings",
  description: "Improve your local search rankings with an AI-powered local SEO tool. Get Google Business Profile audits, local keyword research, citation tracking, and AI review responses to attract more nearby customers.",
  keywords: [
    "local SEO",
    "local SEO tool",
    "Google Business Profile optimization",
    "local keyword research",
    "citation management",
    "local search rankings",
    "GBP audit",
    "AI SEO tool",
    "local business marketing",
    "Google Maps ranking",
  ],
  authors: [{ name: "Asad Ullah" }],
  metadataBase: new URL("https://local-seo-suite-sand.vercel.app"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Local SEO Suite — AI Local SEO Tool for Higher Local Rankings",
    description: "AI-powered local SEO: Google Business Profile audits, local keyword research, citation tracking, and review responses that help you rank higher and win nearby customers.",
    url: "https://local-seo-suite-sand.vercel.app",
    siteName: "Local SEO Suite",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Local SEO Suite — AI Local SEO Tool",
    description: "Rank higher in local search with AI-powered Google Business Profile audits, keyword research, and citation tracking.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
  );
}
