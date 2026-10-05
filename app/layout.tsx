import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "ol/ol.css";
import "ol-layerswitcher/dist/ol-layerswitcher.css";
import "react-toastify/dist/ReactToastify.css";
import "@/globals.css";
import ClientWrapper from "@/components/ClientWrapper";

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
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  );
}
