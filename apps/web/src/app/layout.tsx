import type { Metadata } from "next";
import { Geist_Mono, SN_Pro } from "next/font/google";

import "./globals.css";

const snPro = SN_Pro({
  variable: "--font-sn-pro",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Khrumko Pizza",
  description: "Khrumko Pizza",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${snPro.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
