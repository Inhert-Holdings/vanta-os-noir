import "./globals.css";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { LicenseGate } from "./components/LicenseGate";
import { RouteLoader } from "./components/RouteLoader";

const display = Manrope({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"]
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"]
});

export const metadata = {
  title: "VANTA KDS",
  description: "Kitchen Display System"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${jetbrains.variable}`}>
        <RouteLoader />
        <LicenseGate>{children}</LicenseGate>
      </body>
    </html>
  );
}
