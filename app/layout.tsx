import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import GoogleAnalytics from "./components/GoogleAnalytics";
import ThemeProvider from "./components/ThemeProvider";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

const SITE_URL = "https://www.hassanfaisal.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Hassan Faisal — Award-Winning AI Engineer",
    template: "%s | Hassan Faisal",
  },
  description:
    "Award-winning AI Engineer building multi-agent systems, RAG pipelines, and automation. 2 published papers. Best Product Award at Comeback Pakistan.",
  keywords: [
    "Hassan Faisal",
    "AI Engineer",
    "Award-Winning",
    "Multi-Agent Systems",
    "RAG",
    "LangGraph",
    "FastAPI",
    "Machine Learning",
    "Python",
  ],
  authors: [{ name: "Hassan Faisal", url: SITE_URL }],
  creator: "Hassan Faisal",
  openGraph: {
    title: "Hassan Faisal — Award-Winning AI Engineer",
    description:
      "Multi-agent AI systems, RAG pipelines, and automation — built to reason, retrieve, and hold up in production.",
    url: SITE_URL,
    siteName: "Hassan Faisal",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hassan Faisal — Award-Winning AI Engineer",
    description:
      "Multi-agent AI systems, RAG pipelines, and automation — built to reason, retrieve, and hold up in production.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a09" },
  ],
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Hassan Faisal",
  jobTitle: "Associate AI Engineer",
  url: SITE_URL,
  image: `${SITE_URL}/avatar.png`,
  email: "mailto:hassan@hassanfaisal.com",
  worksFor: {
    "@type": "Organization",
    name: "Deep Cognitive Solutions",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "National College of Business Administration & Economics",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lahore",
    addressCountry: "PK",
  },
  sameAs: [
    "https://github.com/Hassan-Faisal",
    "https://www.linkedin.com/in/hassan-faisal",
    "https://orcid.org/0009-0006-1434-894X",
    "https://scholar.google.com/citations?user=VGsS-DwAAAAJ&hl=en",
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${mono.variable} scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="bg-white font-sans text-stone-900 antialiased dark:bg-stone-950 dark:text-stone-100">
        <ThemeProvider>{children}</ThemeProvider>
        <Analytics />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
