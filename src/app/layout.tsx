import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import ClerkProviderThemed from "@/components/ClerkProviderThemed";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Hasta Rekha — Your destiny, written in your hands",
  description:
    "Book a personal phone astrology consultation. Jathakam & palmistry readings in Telugu and English for just ₹9.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Serif+Telugu:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-paper font-sans text-mocha-deep antialiased">
        <LanguageProvider>
          <ClerkProviderThemed>
            <Navbar />
            {children}
            <Footer />
          </ClerkProviderThemed>
        </LanguageProvider>
      </body>
    </html>
  );
}
