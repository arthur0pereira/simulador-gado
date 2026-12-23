import type { Metadata, Viewport } from "next";
import { ErrorReporter } from "@/components/error-reporter";
import { Preloader } from "@/components/preloader";
import { RefTracker } from "@/components/ref-tracker";
import { ScrollIndicator } from "@/components/scroll-indicator";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Arroba Real — Simulador de Recria e Engorda",
    template: "%s · Arroba Real",
  },
  description: "Descubra se o seu lote dá lucro e vence o CDI antes de comprar o gado.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#236436",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="light" data-theme="light">
      <body className="bg-background text-foreground min-h-screen text-base antialiased">
        <ErrorReporter />
        <RefTracker />
        <Preloader />
        <ScrollIndicator />
        <main className="stagger mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-8 sm:py-10">{children}</main>
      </body>
    </html>
  );
}
