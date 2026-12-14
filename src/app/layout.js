import "@fontsource/newsreader/latin-400.css";
import "@fontsource/newsreader/latin-500.css";
import "@fontsource/libre-franklin/latin-400.css";
import "@fontsource/libre-franklin/latin-500.css";
import "@fontsource/libre-franklin/latin-600.css";
import "@fontsource/courier-prime/latin-400.css";
import "@fontsource/courier-prime/latin-700.css";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata = {
  title: "Hari Raparla",
  description: "CS + Math at the University of Michigan. I build AI agents and the systems behind them.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-stone font-sans text-ink antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
