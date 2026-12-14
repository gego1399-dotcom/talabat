import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sanad | أكلك المفضل لحد عندك",
  description: "Sanad — اطلب من مطاعمك المفضلة واستمتع بتوصيل سريع.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}