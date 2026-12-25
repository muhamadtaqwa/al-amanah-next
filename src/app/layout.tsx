import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import TopProgressBar from "@/components/layout/TopProgressBar";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Al-Amanah Mobile",
  description: "Sistem Informasi Pondok Pesantren Al-Amanah",
  icons: {
    icon: "/icon-amanah.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${poppins.className} bg-[#EEF8FD] dark:bg-slate-950 text-slate-800 dark:text-slate-100 antialiased transition-colors duration-200`}>
        <ThemeProvider>
          <TopProgressBar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
