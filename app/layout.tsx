import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "SPK Monitoring Dashboard",
    template: "%s | SPK Monitoring Dashboard",
  },
  description:
    "Executive monitoring dashboard for departments, contracts, SPK progress, and realization.",
  applicationName: "SPK Monitoring Dashboard",
  authors: [{ name: "Bagus Lencana" }],
  creator: "Bagus Lencana",
  openGraph: {
    title: "SPK Monitoring Dashboard",
    description:
      "Executive monitoring dashboard for departments, contracts, and SPK performance.",
    siteName: "SPK Monitoring Dashboard",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
