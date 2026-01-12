import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
  title: "SmartBookkeeper - 智能记账",
  description: "Upload your payment screenshots and let AI handle the rest. Private, fast, and secure.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className={inter.variable} suppressHydrationWarning={true}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
