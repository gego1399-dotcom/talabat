import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "طلبات | أكلك المفضل لحد عندك",
  description: "اطلب من مطاعمك المفضلة واستمتع بتوصيل سريع.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}