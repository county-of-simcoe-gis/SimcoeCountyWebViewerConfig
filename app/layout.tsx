import type { Metadata } from "next";
import Providers from "@/providers";
import { Inter } from "next/font/google";

import AuthProvider from "@/auth/Provider";
import Header from "@/components/Header";
import "./globals.css";
import Modal from "@/components/Modal";

const inter = Inter({ subsets: ["latin"] });
export const metadata: Metadata = {
  title: "Simcoe County Webmap Viewer - Map Configuration",
  description: "Customize a map configuration that works for you",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <Providers>
            <Header />
            <main className="container mx-auto p-4">
              <div className="bg-card text-card-foreground shadow-md rounded-lg p-6">{children}</div>
            </main>
            <Modal />
          </Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
