import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import QueryProvider from "@/core/providers/query-provider";
import Header from "@/components/layout/header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TanStack Query CRUD Demo",
  description:
    "Learn TanStack Query, Axios, Zustand, React Hook Form & Zod through a hands-on CRUD demo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* 📌 QueryProvider wraps the entire app so all pages can use
            useQuery / useMutation hooks. */}
        <QueryProvider>
          <Header />
          {children}
          {/* Sonner toast container — shows success/error notifications */}
          <Toaster richColors position="top-right" />
        </QueryProvider>
      </body>
    </html>
  );
}
