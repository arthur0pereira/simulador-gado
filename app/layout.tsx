import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Simulador de Recria e Engorda",
  description: "Calculadora de recria e engorda de gado de corte.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="light" data-theme="light">
      <body className="bg-background text-foreground min-h-screen text-base antialiased">
        <main className="stagger mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10">{children}</main>
      </body>
    </html>
  );
}
