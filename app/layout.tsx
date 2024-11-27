import type { Metadata } from "next";
import Providers from "@/providers";
import { Inter } from "next/font/google";

import AuthProvider from "@/auth/Provider";
import Header from "@/components/Header";
import { authOptions } from "@/auth/authOptions";
import { getServerSession } from "next-auth";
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
  const session = await getServerSession(authOptions);
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <Providers>
            <Header />

            {session && (
              <span className="text-green">
                Welcome, {session?.user?.name}
                {JSON.stringify(session)}
              </span>
            )}
            {children}
            <Modal />
          </Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
