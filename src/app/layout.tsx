import type { Metadata } from "next";
import { Fira_Code } from "next/font/google";
import localFont from "next/font/local";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

const cyberAtlas = localFont({
  variable: "--font-cyberatlas",
  display: "swap",
  src: [
    { path: "./fonts/CyberAtlas-UltraLight.woff2", weight: "200", style: "normal" },
    { path: "./fonts/CyberAtlas-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/CyberAtlas-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/CyberAtlas-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/CyberAtlas-DemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/CyberAtlas-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/CyberAtlas-UltraBold.woff2", weight: "800", style: "normal" },
    { path: "./fonts/CyberAtlas-Black.woff2", weight: "900", style: "normal" },
  ],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Python Master - הכנה למבחן בפייתון",
  description: "פלטפורמת לימוד פייתון אינטראקטיבית בעברית עם ויזואליזציות זיכרון וסימולטור מבחנים",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`dark ${cyberAtlas.variable} ${firaCode.variable}`}>
      <body
        className="font-sans antialiased bg-background-dark text-on-surface min-h-screen"
      >
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
